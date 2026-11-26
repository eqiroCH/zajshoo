import { randomBytes } from "node:crypto";

/** Sortierbare, kurze IDs: 20261126-k3j9x2ab */
export function newId() {
  const d = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  return `${d}-${randomBytes(6).toString("base64url").replace(/[-_]/g, "x").toLowerCase()}`;
}

export const isId = (s: unknown): s is string => typeof s === "string" && /^\d{8}-[a-z0-9]{8}$/.test(s);
