import "server-only";
import { kv } from "./store";
import type { ProductSlug } from "./settings";

export type FileInfo = { filename: string; size: number; uploadedAt: string };
const fileKey = (slug: ProductSlug) => `files/${slug}`;
const metaKey = (slug: ProductSlug) => `file-meta/${slug}`;

export const MAX_PDF_BYTES = 4.5 * 1024 * 1024; // Netlify-Funktionen: max. 6 MB Request

export async function productFile(slug: ProductSlug, withData = false) {
  const info = await kv().getJSON<FileInfo>(metaKey(slug));
  if (!info) return null;
  if (!withData) return { ...info, data: null };
  const entry = await kv().getBinary(fileKey(slug));
  return entry ? { ...info, data: entry.data } : null;
}

export async function saveProductFile(slug: ProductSlug, filename: string, data: ArrayBuffer) {
  const info: FileInfo = {
    filename: filename.replace(/[^\w.\- äöüÄÖÜ]/g, "_").slice(0, 120) || `${slug}.pdf`,
    size: data.byteLength,
    uploadedAt: new Date().toISOString(),
  };
  await kv().setBinary(fileKey(slug), data, info);
  await kv().setJSON(metaKey(slug), info);
  return info;
}

export async function deleteProductFile(slug: ProductSlug) {
  await kv().delete(fileKey(slug));
  await kv().delete(metaKey(slug));
}
