import { getBlock, listBlocks, setBlock, slotStarts } from "@/lib/availability";
import { guard } from "@/lib/admin-guard";
import { fail, json, readJson } from "@/lib/http";
import { listBookings } from "@/lib/records";
import { getSettings } from "@/lib/settings";
import { isDate, isTime, weekdayOf } from "@/lib/time";

export const dynamic = "force-dynamic";

/** Monatsdaten für den Admin-Kalender: Sperren, Buchungen, Öffnungszeiten. */
export async function GET(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  const month = new URL(req.url).searchParams.get("month") ?? "";
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return fail("Ungültiger Monat");
  const [settings, blocks, bookings] = await Promise.all([getSettings(), listBlocks(month), listBookings()]);
  return json({
    hours: settings.hours,
    blocks,
    bookings: bookings
      .filter((b) => b.date.startsWith(month) && b.status !== "cancelled")
      .map(({ id, name, email, date, time, duration, topic, status, paid, method }) => ({
        id, name, email, date, time, duration, topic, status, paid, method,
      })),
  });
}

/**
 * Sperren ändern.
 * { date, full: boolean }            → ganzen Tag sperren/freigeben
 * { date, time, blocked: boolean }   → einzelne halbe Stunde
 * { date, times: string[], blocked } → mehrere auf einmal
 */
export async function POST(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  const body = await readJson(req);
  const date = body.date;
  if (!isDate(date)) return fail("Ungültiges Datum");
  const block = await getBlock(date);
  if (typeof body.full === "boolean") {
    block.full = body.full;
  }
  const times = Array.isArray(body.times) ? body.times : body.time !== undefined ? [body.time] : [];
  if (times.length) {
    if (!times.every(isTime)) return fail("Ungültige Uhrzeit");
    const set = new Set(block.times);
    for (const t of times as string[]) {
      if (body.blocked) set.add(t);
      else set.delete(t);
    }
    block.times = [...set];
  }
  await setBlock(date, block);
  const settings = await getSettings();
  return json({ block: await getBlock(date), starts: slotStarts(settings.hours[weekdayOf(date)], 30) });
}
