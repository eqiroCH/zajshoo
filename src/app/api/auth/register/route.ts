import { cookies } from "next/headers";
import { createUser, cookieOptions, isEmail, USER_COOKIE, USER_COOKIE_MAX_AGE, userSessionToken } from "@/lib/auth";
import { fail, json, readJson, str } from "@/lib/http";

export async function POST(req: Request) {
  const body = await readJson(req);
  const name = str(body.name, 100);
  const email = str(body.email, 200);
  const password = typeof body.password === "string" ? body.password : "";
  if (name.length < 2) return fail("Bitte gib deinen Namen ein.");
  if (!isEmail(email)) return fail("Bitte gib eine gültige E-Mail-Adresse ein.");
  if (password.length < 8) return fail("Das Passwort braucht mindestens 8 Zeichen.");
  if (password.length > 200) return fail("Das Passwort ist zu lang.");
  const user = await createUser(name, email, password);
  if (!user) return fail("Mit dieser E-Mail gibt es schon ein Konto. Melde dich an.", 409);
  (await cookies()).set(USER_COOKIE, userSessionToken(user.email), cookieOptions(USER_COOKIE_MAX_AGE));
  return json({ ok: true, user: { name: user.name, email: user.email } });
}
