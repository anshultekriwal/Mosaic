/** ISO-8601 weeks (Monday start, UTC) are ECHO's reporting period for weekly data. */

export type WeekKey = string; // "2026-W48"

const DAY = 86_400_000;

/** The person's local calendar date, as a UTC timestamp, so weeks turn over at local midnight. */
function utcDate(d: Date) {
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
}

export function weekKey(date: Date | string | number): WeekKey {
  const d = new Date(date);
  const t = utcDate(d);
  const day = (new Date(t).getUTCDay() + 6) % 7; // Mon=0
  const thursday = t - day * DAY + 3 * DAY;
  const year = new Date(thursday).getUTCFullYear();
  const jan4 = Date.UTC(year, 0, 4);
  const jan4Day = (new Date(jan4).getUTCDay() + 6) % 7;
  const week1Monday = jan4 - jan4Day * DAY;
  const week = Math.floor((thursday - 3 * DAY - week1Monday) / (7 * DAY)) + 1;
  return `${year}-W${String(week).padStart(2, "0")}`;
}

/** Monday 00:00 UTC of the given ISO week. */
export function weekStart(key: WeekKey): Date {
  const [y, w] = key.split("-W").map(Number);
  const jan4 = Date.UTC(y, 0, 4);
  const jan4Day = (new Date(jan4).getUTCDay() + 6) % 7;
  return new Date(jan4 - jan4Day * DAY + (w - 1) * 7 * DAY);
}

export function addWeeks(key: WeekKey, n: number): WeekKey {
  return weekKey(weekStart(key).getTime() + n * 7 * DAY + 3 * DAY);
}

/** Whole weeks from a to b (positive when b is later). */
export function weeksBetween(a: WeekKey, b: WeekKey): number {
  return Math.round((weekStart(b).getTime() - weekStart(a).getTime()) / (7 * DAY));
}

export function compareWeeks(a: WeekKey, b: WeekKey) {
  return weeksBetween(b, a);
}

export function weekLabel(key: WeekKey, opts: { short?: boolean } = {}) {
  const s = weekStart(key);
  const e = new Date(s.getTime() + 6 * DAY);
  const f = (d: Date) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
  return opts.short ? f(s) : `${f(s)} – ${f(e)}`;
}

/** A rolling clothing window is 13 ISO weeks (91 days), the closest whole-week match to 90 days. */
export const ROLLING_WEEKS = 13;
