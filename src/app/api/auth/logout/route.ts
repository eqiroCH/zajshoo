import { cookies } from "next/headers";
import { USER_COOKIE } from "@/lib/auth";
import { json } from "@/lib/http";

export async function POST() {
  (await cookies()).delete(USER_COOKIE);
  return json({ ok: true });
}
