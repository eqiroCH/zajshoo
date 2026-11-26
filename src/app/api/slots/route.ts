import { availableSlots } from "@/lib/availability";
import { fail, json } from "@/lib/http";
import { getSettings } from "@/lib/settings";
import { isDate } from "@/lib/time";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const date = params.get("date");
  const duration = Number(params.get("duration"));
  if (!isDate(date) || (duration !== 30 && duration !== 60)) return fail("Ungültige Anfrage");
  const settings = await getSettings();
  if (!settings.coaching.active) return json({ slots: [] });
  return json({ slots: await availableSlots(date, duration, settings) });
}
