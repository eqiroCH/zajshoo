import "server-only";
import { getStore } from "@netlify/blobs";
import { bufferedFetch } from "./blobs-fetch";
import { promises as fs } from "node:fs";
import path from "node:path";

/**
 * Kleiner Key/Value-Speicher.
 * - Auf Netlify: Netlify Blobs (site-weiter Store, starke Konsistenz).
 * - Lokal (`next dev` oder ZJ_LOCAL_STORE=1): Dateien unter ./.data
 *
 * Keys sind hierarchisch mit "/" aufgebaut, z. B. "bookings/<id>".
 */
export type BinaryEntry = { data: ArrayBuffer; metadata: Record<string, unknown> };

interface KV {
  getJSON<T>(key: string): Promise<T | null>;
  setJSON(key: string, value: unknown, opts?: { onlyIfNew?: boolean }): Promise<boolean>;
  getBinary(key: string): Promise<BinaryEntry | null>;
  setBinary(key: string, data: ArrayBuffer, metadata: Record<string, unknown>): Promise<void>;
  delete(key: string): Promise<void>;
  list(prefix: string): Promise<string[]>;
}

const STORE_NAME = "zajshoo";

function netlifyKV(): KV {
  const store = getStore({ name: STORE_NAME, consistency: "strong", fetch: bufferedFetch });
  return {
    async getJSON<T>(key: string) {
      return ((await store.get(key, { type: "json" })) as T | null) ?? null;
    },
    async setJSON(key, value, opts) {
      if (opts?.onlyIfNew) {
        const res = await store.setJSON(key, value, { onlyIfNew: true });
        return res.modified;
      }
      await store.setJSON(key, value);
      return true;
    },
    async getBinary(key) {
      const entry = await store.getWithMetadata(key, { type: "arrayBuffer" });
      if (entry === null) return null;
      return { data: entry.data, metadata: (entry.metadata ?? {}) as Record<string, unknown> };
    },
    async setBinary(key, data, metadata) {
      await store.set(key, data, { metadata });
    },
    async delete(key) {
      await store.delete(key);
    },
    async list(prefix) {
      const { blobs } = await store.list({ prefix });
      return blobs.map((b) => b.key);
    },
  };
}

const DATA_DIR = path.join(process.cwd(), ".data");

function fileFor(key: string) {
  // Jeder Key-Teil wird encodiert, damit beliebige Zeichen (z. B. E-Mails) erlaubt sind.
  const parts = key.split("/").map((p) => encodeURIComponent(p));
  return path.join(DATA_DIR, ...parts);
}

function localKV(): KV {
  return {
    async getJSON<T>(key: string) {
      try {
        return JSON.parse(await fs.readFile(fileFor(key) + ".json", "utf8")) as T;
      } catch {
        return null;
      }
    },
    async setJSON(key, value, opts) {
      const file = fileFor(key) + ".json";
      await fs.mkdir(path.dirname(file), { recursive: true });
      try {
        await fs.writeFile(file, JSON.stringify(value, null, 2), { flag: opts?.onlyIfNew ? "wx" : "w" });
        return true;
      } catch (err) {
        if ((err as NodeJS.ErrnoException).code === "EEXIST") return false;
        throw err;
      }
    },
    async getBinary(key) {
      try {
        const buf = await fs.readFile(fileFor(key) + ".bin");
        const meta = JSON.parse(await fs.readFile(fileFor(key) + ".meta", "utf8"));
        return { data: buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, metadata: meta };
      } catch {
        return null;
      }
    },
    async setBinary(key, data, metadata) {
      const file = fileFor(key);
      await fs.mkdir(path.dirname(file), { recursive: true });
      await fs.writeFile(file + ".bin", Buffer.from(data));
      await fs.writeFile(file + ".meta", JSON.stringify(metadata));
    },
    async delete(key) {
      for (const ext of [".json", ".bin", ".meta"]) {
        await fs.rm(fileFor(key) + ext, { force: true });
      }
    },
    async list(prefix) {
      const out: string[] = [];
      async function walk(dir: string, keyParts: string[]) {
        let entries: import("node:fs").Dirent[];
        try {
          entries = await fs.readdir(dir, { withFileTypes: true });
        } catch {
          return;
        }
        for (const e of entries) {
          if (e.isDirectory()) {
            await walk(path.join(dir, e.name), [...keyParts, decodeURIComponent(e.name)]);
          } else if (e.name.endsWith(".json") || e.name.endsWith(".bin")) {
            const base = e.name.replace(/\.(json|bin)$/, "");
            out.push([...keyParts, decodeURIComponent(base)].join("/"));
          }
        }
      }
      await walk(DATA_DIR, []);
      return out.filter((k) => k.startsWith(prefix)).sort();
    },
  };
}

let local: KV | null = null;

export function kv(): KV {
  if (local) return local;
  if (process.env.ZJ_LOCAL_STORE === "1") return (local = localKV());
  try {
    // Pro Aufruf neu öffnen: der Blobs-Kontext kommt aus der jeweiligen Anfrage.
    return netlifyKV();
  } catch (err) {
    // Ausserhalb von Netlify (lokale Entwicklung) gibt es keinen Blobs-Kontext.
    if ((err as Error).name === "MissingBlobsEnvironmentError" && process.env.NODE_ENV !== "production") {
      console.info("[store] Kein Netlify-Blobs-Kontext – nutze lokalen Speicher in ./.data");
      return (local = localKV());
    }
    throw err;
  }
}
