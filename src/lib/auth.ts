import "server-only";
import { createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies, headers } from "next/headers";
import { cookieDomainFor } from "./sites";
import { kv } from "./store";

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;

export const USER_COOKIE = "zj_session";
export const ADMIN_COOKIE = "zj_admin";
const USER_TTL = 60 * 60 * 24 * 30; // 30 Tage
const ADMIN_TTL = 60 * 60 * 12; // 12 Stunden

function secret() {
  const s = process.env.SESSION_SECRET;
  if (s && s.length >= 16) return s;
  if (process.env.NODE_ENV !== "production") return "dev-only-secret-change-me";
  throw new Error("SESSION_SECRET ist nicht gesetzt");
}

// ---------- Signierte Tokens ----------
function b64url(buf: Buffer | string) {
  return Buffer.from(buf).toString("base64url");
}

export function sign(payload: Record<string, unknown>, ttlSeconds: number) {
  const body = b64url(JSON.stringify({ ...payload, exp: Math.floor(Date.now() / 1000) + ttlSeconds }));
  const sig = createHmac("sha256", secret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function verify<T extends Record<string, unknown>>(token: string | undefined): (T & { exp: number }) | null {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = createHmac("sha256", secret()).update(body).digest();
  const given = Buffer.from(sig, "base64url");
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  try {
    const data = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (typeof data.exp !== "number" || data.exp < Date.now() / 1000) return null;
    return data;
  } catch {
    return null;
  }
}

// ---------- Passwörter ----------
export async function hashPassword(pw: string) {
  const salt = randomBytes(16);
  const hash = await scrypt(pw, salt, 64);
  return `scrypt$${salt.toString("base64")}$${hash.toString("base64")}`;
}

export async function checkPassword(pw: string, stored: string) {
  const [alg, saltB64, hashB64] = stored.split("$");
  if (alg !== "scrypt" || !saltB64 || !hashB64) return false;
  const expected = Buffer.from(hashB64, "base64");
  const hash = await scrypt(pw, Buffer.from(saltB64, "base64"), expected.length);
  return timingSafeEqual(hash, expected);
}

// ---------- Kunden ----------
export type User = {
  email: string;
  name: string;
  passwordHash: string;
  createdAt: string;
};

export type PublicUser = { email: string; name: string };

export const normalizeEmail = (e: string) => e.trim().toLowerCase();
export const isEmail = (e: unknown): e is string =>
  typeof e === "string" && e.length <= 200 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());

const userKey = (email: string) => `users/${normalizeEmail(email)}`;

export async function findUser(email: string) {
  return kv().getJSON<User>(userKey(email));
}

export async function createUser(name: string, email: string, password: string) {
  const user: User = {
    email: normalizeEmail(email),
    name: name.trim().slice(0, 100),
    passwordHash: await hashPassword(password),
    createdAt: new Date().toISOString(),
  };
  const created = await kv().setJSON(userKey(email), user, { onlyIfNew: true });
  return created ? user : null;
}

export async function updateUser(user: User) {
  await kv().setJSON(userKey(user.email), user);
}

export async function listUsers() {
  const keys = await kv().list("users/");
  const users = await Promise.all(keys.map((k) => kv().getJSON<User>(k)));
  return users.filter((u): u is User => !!u);
}

export function userSessionToken(email: string) {
  return sign({ e: normalizeEmail(email) }, USER_TTL);
}

export const cookieOptions = (maxAge: number) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge,
});

/** Setzt ein Login-Cookie – auf der eigenen Domain gültig für alle Subdomains. */
export async function setAuthCookie(name: string, value: string, maxAge: number) {
  const domain = cookieDomainFor((await headers()).get("host"));
  (await cookies()).set(name, value, { ...cookieOptions(maxAge), domain });
}

export async function clearAuthCookie(name: string) {
  const domain = cookieDomainFor((await headers()).get("host"));
  (await cookies()).set(name, "", { ...cookieOptions(0), domain });
}

export const USER_COOKIE_MAX_AGE = USER_TTL;
export const ADMIN_COOKIE_MAX_AGE = ADMIN_TTL;

/** Aktuell eingeloggter Kunde (oder null). */
export async function getCurrentUser(): Promise<PublicUser | null> {
  const token = (await cookies()).get(USER_COOKIE)?.value;
  const data = verify<{ e: string }>(token);
  if (!data) return null;
  const user = await findUser(data.e);
  if (!user) return null;
  return { email: user.email, name: user.name };
}

// ---------- Admin ----------
export function adminConfigured() {
  return !!process.env.ADMIN_PASSWORD;
}

export function checkAdminPassword(pw: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  const a = createHmac("sha256", "cmp").update(pw).digest();
  const b = createHmac("sha256", "cmp").update(expected).digest();
  return timingSafeEqual(a, b);
}

export function adminToken() {
  return sign({ admin: true }, ADMIN_TTL);
}

export async function isAdmin() {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  const data = verify<{ admin: boolean }>(token);
  return !!data?.admin;
}

// ---------- Passwort zurücksetzen ----------
/** Token enthält einen Teil des aktuellen Hashes → nach Passwortwechsel ungültig. */
export function resetToken(user: User) {
  return sign({ e: user.email, h: user.passwordHash.slice(-12) }, 60 * 60);
}

export async function userFromResetToken(token: string) {
  const data = verify<{ e: string; h: string }>(token);
  if (!data) return null;
  const user = await findUser(data.e);
  if (!user || user.passwordHash.slice(-12) !== data.h) return null;
  return user;
}

/** Nur relative Pfade als Weiterleitung zulassen. */
export function safeNext(next: unknown, fallback = "/konto") {
  if (typeof next !== "string" || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) return fallback;
  return next;
}
