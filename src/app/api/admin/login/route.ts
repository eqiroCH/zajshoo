import { cookies } from "next/headers";
import { ADMIN_COOKIE, ADMIN_COOKIE_MAX_AGE, adminConfigured, adminToken, checkAdminPassword, cookieOptions } from "@/lib/auth";
import { fail, json, readJson, slowDown } from "@/lib/http";

export async function POST(req: Request) {
  if (!adminConfigured()) return fail("ADMIN_PASSWORD ist nicht gesetzt.", 503);
  const body = await readJson(req);
  const password = typeof body.password === "string" ? body.password.slice(0, 200) : "";
  if (!checkAdminPassword(password)) {
    await slowDown();
    return fail("Falsches Passwort.", 401);
  }
  (await cookies()).set(ADMIN_COOKIE, adminToken(), cookieOptions(ADMIN_COOKIE_MAX_AGE));
  return json({ ok: true });
}
