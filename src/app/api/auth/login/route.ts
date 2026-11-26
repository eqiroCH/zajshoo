import { cookies } from "next/headers";
import { checkPassword, cookieOptions, findUser, isEmail, USER_COOKIE, USER_COOKIE_MAX_AGE, userSessionToken } from "@/lib/auth";
import { fail, json, readJson, slowDown, str } from "@/lib/http";

export async function POST(req: Request) {
  const body = await readJson(req);
  const email = str(body.email, 200);
  const password = typeof body.password === "string" ? body.password.slice(0, 200) : "";
  if (!isEmail(email) || !password) return fail("E-Mail und Passwort eingeben.");
  const user = await findUser(email);
  if (!user || !(await checkPassword(password, user.passwordHash))) {
    await slowDown();
    return fail("E-Mail oder Passwort stimmt nicht.", 401);
  }
  (await cookies()).set(USER_COOKIE, userSessionToken(user.email), cookieOptions(USER_COOKIE_MAX_AGE));
  return json({ ok: true, user: { name: user.name, email: user.email } });
}
