import "server-only";
import { kv } from "./store";
import type { DayHours, Settings } from "./settings";
import { addDays, fromMinutes, isDate, todayZurich, toMinutes, weekdayOf, zurichToDate } from "./time";

export const SLOT_MINUTES = 30;

/** Gesperrte Zeiten eines Tages (vom Admin gesetzt). */
export type DayBlock = { full: boolean; times: string[] };

/** Belegung eines 30-Minuten-Slots durch eine Buchung. */
export type SlotLock = { bookingId: string; status: "hold" | "booked"; expiresAt?: string };

const blockKey = (date: string) => `blocks/${date}`;
const lockKey = (date: string, time: string) => `locks/${date}/${time}`;

export async function getBlock(date: string): Promise<DayBlock> {
  return (await kv().getJSON<DayBlock>(blockKey(date))) ?? { full: false, times: [] };
}

export async function setBlock(date: string, block: DayBlock) {
  const clean: DayBlock = { full: !!block.full, times: [...new Set(block.times)].sort() };
  if (!clean.full && clean.times.length === 0) await kv().delete(blockKey(date));
  else await kv().setJSON(blockKey(date), clean);
}

/** Alle Sperren mit Datum, das mit `prefix` beginnt (z. B. "2026-12"). */
export async function listBlocks(prefix: string): Promise<Record<string, DayBlock>> {
  const keys = await kv().list(`blocks/${prefix}`);
  const entries = await Promise.all(
    keys.map(async (k) => [k.slice("blocks/".length), await kv().getJSON<DayBlock>(k)] as const),
  );
  return Object.fromEntries(entries.filter(([, b]) => b)) as Record<string, DayBlock>;
}

function lockActive(lock: SlotLock | null, now = Date.now()) {
  if (!lock) return false;
  if (lock.status === "hold" && lock.expiresAt && new Date(lock.expiresAt).getTime() < now) return false;
  return true;
}

/** Aktive Belegungen eines Tages, Schlüssel = Uhrzeit. */
export async function getLocks(date: string): Promise<Record<string, SlotLock>> {
  const keys = await kv().list(`locks/${date}/`);
  const out: Record<string, SlotLock> = {};
  await Promise.all(
    keys.map(async (k) => {
      const lock = await kv().getJSON<SlotLock>(k);
      if (lockActive(lock)) out[k.split("/").pop()!] = lock!;
    }),
  );
  return out;
}

/** Startzeiten innerhalb der Öffnungszeiten, an denen eine Session dieser Dauer Platz hat. */
export function slotStarts(hours: DayHours, duration: number) {
  if (!hours.open) return [];
  const from = toMinutes(hours.from);
  const to = toMinutes(hours.to);
  const out: string[] = [];
  for (let t = from; t + duration <= to; t += SLOT_MINUTES) out.push(fromMinutes(t));
  return out;
}

export function subSlots(time: string, duration: number) {
  const start = toMinutes(time);
  return Array.from({ length: duration / SLOT_MINUTES }, (_, i) => fromMinutes(start + i * SLOT_MINUTES));
}

export function withinHorizon(date: string, settings: Settings, now = Date.now()) {
  const today = todayZurich(now);
  return date >= today && date <= addDays(today, settings.horizonDays);
}

export async function availableSlots(date: string, duration: 30 | 60, settings: Settings, now = Date.now()) {
  if (!isDate(date) || !withinHorizon(date, settings, now)) return [];
  const hours = settings.hours[weekdayOf(date)];
  const starts = slotStarts(hours, duration);
  if (starts.length === 0) return [];
  const [block, locks] = await Promise.all([getBlock(date), getLocks(date)]);
  if (block.full) return [];
  const blocked = new Set(block.times);
  const earliest = now + settings.leadHours * 3600_000;
  return starts.filter(
    (t) =>
      zurichToDate(date, t).getTime() >= earliest &&
      subSlots(t, duration).every((s) => !blocked.has(s) && !locks[s]),
  );
}

/** Schnelle Monatsübersicht für den Kunden-Kalender (ohne einzelne Belegungen). */
export async function monthOverview(month: string, settings: Settings, now = Date.now()) {
  const blocks = await listBlocks(month);
  const [y, m] = month.split("-").map(Number);
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const earliest = now + settings.leadHours * 3600_000;
  const out: Record<string, "open" | "closed"> = {};
  for (let d = 1; d <= daysInMonth; d++) {
    const date = `${month}-${String(d).padStart(2, "0")}`;
    const hours = settings.hours[weekdayOf(date)];
    const starts = slotStarts(hours, 30);
    const lastStart = starts.at(-1);
    const open =
      withinHorizon(date, settings, now) &&
      !!lastStart &&
      !blocks[date]?.full &&
      zurichToDate(date, lastStart).getTime() >= earliest &&
      starts.some((s) => !blocks[date]?.times.includes(s));
    out[date] = open ? "open" : "closed";
  }
  return out;
}

/**
 * Reserviert alle 30-Minuten-Slots einer Buchung atomar (onlyIfNew).
 * Abgelaufene Reservierungen werden dabei überschrieben.
 */
export async function acquireSlots(
  date: string,
  time: string,
  duration: number,
  lock: SlotLock,
): Promise<boolean> {
  const acquired: string[] = [];
  for (const slot of subSlots(time, duration)) {
    const key = lockKey(date, slot);
    let ok = await kv().setJSON(key, lock, { onlyIfNew: true });
    if (!ok) {
      const existing = await kv().getJSON<SlotLock>(key);
      if (!lockActive(existing)) {
        await kv().delete(key);
        ok = await kv().setJSON(key, lock, { onlyIfNew: true });
      }
    }
    if (!ok) {
      await Promise.all(acquired.map((k) => kv().delete(k)));
      return false;
    }
    acquired.push(key);
  }
  return true;
}

export async function updateSlots(date: string, time: string, duration: number, lock: SlotLock) {
  await Promise.all(subSlots(time, duration).map((s) => kv().setJSON(lockKey(date, s), lock)));
}

/** Gibt Slots frei – aber nur, wenn sie wirklich zu dieser Buchung gehören. */
export async function releaseSlots(date: string, time: string, duration: number, bookingId: string) {
  await Promise.all(
    subSlots(time, duration).map(async (s) => {
      const key = lockKey(date, s);
      const lock = await kv().getJSON<SlotLock>(key);
      if (lock?.bookingId === bookingId) await kv().delete(key);
    }),
  );
}
