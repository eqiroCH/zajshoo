import { findUser, isEmail, resetToken } from "@/lib/auth";
import { emailConfigured, layout, sendEmail } from "@/lib/email";
import { fail, json, readJson, slowDown, str } from "@/lib/http";
import { site } from "@/lib/site";

export async function POST(req: Request) {
  if (!emailConfigured()) {
    return fail(`Zurücksetzen per E-Mail ist noch nicht aktiv. Schreib an ${site.contact.email}.`, 503);
  }
  const body = await readJson(req);
  const email = str(body.email, 200);
  if (!isEmail(email)) return fail("Bitte gib eine gültige E-Mail-Adresse ein.");
  const user = await findUser(email);
  if (user) {
    const link = `${site.url}/konto/passwort?token=${encodeURIComponent(resetToken(user))}`;
    await sendEmail(
      user.email,
      "Passwort zurücksetzen",
      layout("Neues Passwort setzen", [
        `Hey ${user.name}, über den Button kannst du ein neues Passwort setzen. Der Link ist eine Stunde gültig.`,
        "Falls du das nicht warst, ignorier diese Mail einfach.",
      ], { label: "Passwort setzen", href: link }),
    );
  } else {
    await slowDown();
  }
  // Immer gleiche Antwort – verrät nicht, ob ein Konto existiert
  return json({ ok: true });
}
