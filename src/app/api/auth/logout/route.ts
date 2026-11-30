import { USER_COOKIE, clearAuthCookie } from "@/lib/auth";
import { json } from "@/lib/http";

export async function POST() {
  await clearAuthCookie(USER_COOKIE);
  return json({ ok: true });
}
