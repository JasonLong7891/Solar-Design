import type { Lang } from "./i18n";

/** Visit windows. Two hours each, with a gap for lunch and prayers. */
export const SLOTS: [string, string][] = [
  ["9–11 am", "صبح 9 سے 11"],
  ["11 am–1 pm", "دن 11 سے 1"],
  ["2–4 pm", "دوپہر 2 سے 4"],
  ["4–6 pm", "شام 4 سے 6"],
];
const SLOT_START = [9, 11, 14, 16];
export const slotText = (i: number | null | undefined, lang: Lang = "en") => (i == null || !SLOTS[i] ? "" : SLOTS[i][lang === "ur" ? 1 : 0]);

const DAYS: [string, string][] = [["Sunday", "اتوار"], ["Monday", "پیر"], ["Tuesday", "منگل"], ["Wednesday", "بدھ"], ["Thursday", "جمعرات"], ["Friday", "جمعہ"], ["Saturday", "ہفتہ"]];
const MONTHS: [string, string][] = [["January", "جنوری"], ["February", "فروری"], ["March", "مارچ"], ["April", "اپریل"], ["May", "مئی"], ["June", "جون"], ["July", "جولائی"], ["August", "اگست"], ["September", "ستمبر"], ["October", "اکتوبر"], ["November", "نومبر"], ["December", "دسمبر"]];

/** Dates are plain YYYY-MM-DD strings in Pakistan time (UTC+5, no daylight saving). */
export const pkNow = (now = new Date()) => new Date(now.getTime() + 5 * 3600_000);
export const today = (now = new Date()) => pkNow(now).toISOString().slice(0, 10);
export const isDate = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s;
export const addDays = (d: string, n: number) => new Date(Date.parse(d) + n * 86400_000).toISOString().slice(0, 10);
export const addMonths = (d: string, n: number) => { const x = new Date(d); const day = x.getUTCDate(); x.setUTCDate(1); x.setUTCMonth(x.getUTCMonth() + n); const last = new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 1, 0)).getUTCDate(); x.setUTCDate(Math.min(day, last)); return x.toISOString().slice(0, 10); };
export const weekday = (d: string) => new Date(d).getUTCDay();

/** The next working days. Closed on Sunday. */
export function workingDays(from: string, count: number) {
  const out: string[] = [];
  for (let d = from; out.length < count; d = addDays(d, 1)) if (weekday(d) !== 0) out.push(d);
  return out;
}
/** Every working day a project of `days` days takes, counting from its start. */
export const projectDays = (start: string, days: number) => workingDays(start, Math.max(1, Math.min(120, days)));

/** A window can be booked until it starts. */
export const slotPassed = (date: string, slot: number, now = new Date()) => date < today(now) || (date === today(now) && pkNow(now).getUTCHours() >= SLOT_START[slot]);

export function dateText(d: string | null | undefined, lang: Lang = "en", short = false) {
  if (!d) return "";
  const x = new Date(d), i = lang === "ur" ? 1 : 0;
  const day = DAYS[x.getUTCDay()][i], month = MONTHS[x.getUTCMonth()][i];
  if (lang === "ur") return `${day}، ${x.getUTCDate()} ${month}`;
  return short ? `${day.slice(0, 3)} ${x.getUTCDate()} ${month.slice(0, 3)}` : `${day} ${x.getUTCDate()} ${month}`;
}
