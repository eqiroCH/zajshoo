import { ADMIN_COOKIE, clearAuthCookie } from "@/lib/auth";
import { json } from "@/lib/http";

export async function POST() {
  await clearAuthCookie(ADMIN_COOKIE);
  return json({ ok: true });
}
