import { monthOverview } from "@/lib/availability";
import { fail, json } from "@/lib/http";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const month = new URL(req.url).searchParams.get("month") ?? "";
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return fail("Ungültiger Monat");
  const settings = await getSettings();
  if (!settings.coaching.active) return json({ days: {} });
  return json({ days: await monthOverview(month, settings) });
}
