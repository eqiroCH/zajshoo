import "server-only";
import { isAdmin } from "./auth";
import { fail } from "./http";

/** Gibt eine 401-Antwort zurück, wenn kein Admin eingeloggt ist. */
export async function guard() {
  return (await isAdmin()) ? null : fail("Nicht angemeldet", 401);
}
