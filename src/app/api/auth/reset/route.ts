import { cookies } from "next/headers";
import { cookieOptions, hashPassword, updateUser, USER_COOKIE, USER_COOKIE_MAX_AGE, userFromResetToken, userSessionToken } from "@/lib/auth";
import { fail, json, readJson } from "@/lib/http";

export async function POST(req: Request) {
  const body = await readJson(req);
  const token = typeof body.token === "string" ? body.token : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (password.length < 8 || password.length > 200) return fail("Das Passwort braucht mindestens 8 Zeichen.");
  const user = await userFromResetToken(token);
  if (!user) return fail("Der Link ist abgelaufen oder wurde schon benutzt. Fordere einen neuen an.", 400);
  user.passwordHash = await hashPassword(password);
  await updateUser(user);
  (await cookies()).set(USER_COOKIE, userSessionToken(user.email), cookieOptions(USER_COOKIE_MAX_AGE));
  return json({ ok: true });
}
