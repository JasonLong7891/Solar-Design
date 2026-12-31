import type { Lang } from "./i18n";

/**
 * Kitchen and bathroom estimates. Based on Glorious Builders' 2026 Lahore rates: a bathroom from about Rs 80,000
 * (basic) to Rs 2.5-4 lakh (premium), a kitchen from Rs 1.5 to 8 lakh. The fixed price always comes from the visit.
 */
export type Room = "bathroom" | "kitchen";
export const ROOMS: Room[] = ["bathroom", "kitchen"];
export const LEVELS: [string, string][] = [["Good", "اچھا"], ["Better", "بہتر"], ["Best", "بہترین"]];
export const SIZES: Record<Room, [string, string][]> = {
  bathroom: [["Up to 35 sq ft", "35 مربع فٹ تک"], ["35 to 55 sq ft", "35 سے 55 مربع فٹ"], ["Over 55 sq ft", "55 مربع فٹ سے زیادہ"]],
  kitchen: [["Up to 80 sq ft", "80 مربع فٹ تک"], ["80 to 120 sq ft", "80 سے 120 مربع فٹ"], ["Over 120 sq ft", "120 مربع فٹ سے زیادہ"]],
};
const BASE: Record<Room, number[]> = { bathroom: [130_000, 170_000, 220_000], kitchen: [220_000, 320_000, 430_000] };
const LEVEL: Record<Room, number[]> = { bathroom: [1, 1.47, 2.05], kitchen: [1, 1.5, 1.95] };
const DAYS: Record<Room, number[]> = { bathroom: [6, 7, 9], kitchen: [9, 12, 15] };

const round = (n: number, k: number) => Math.round(n / k) * k;
export interface Estimate { low: number; high: number; mid: number; days: number }
export function estimate(room: Room, size: number, level: number): Estimate {
  const v = BASE[room][size] * LEVEL[room][level];
  return { low: round(v * 0.9, 5000), high: round(v * 1.15, 5000), mid: round(v, 5000), days: DAYS[room][size] + level };
}

/** Payment stages. The 30% advance buys the tiles and fittings; everything after it follows finished work. */
export const ADVANCE_PCT = 30;
export const STAGES: { pct: number; en: string; ur: string; whenEn: string; whenUr: string }[] = [
  { pct: 30, en: "Advance", ur: "ایڈوانس", whenEn: "Books your start date and buys your materials", whenUr: "کام کی تاریخ پکی اور سامان کی خریداری" },
  { pct: 30, en: "Pipes and wiring in", ur: "پائپ اور وائرنگ مکمل", whenEn: "Old room out, new pipes and wires tested", whenUr: "پرانا سامان نکالا، نئے پائپ اور تار ٹیسٹ شدہ" },
  { pct: 25, en: "Tiles and fittings in", ur: "ٹائلیں اور فٹنگ مکمل", whenEn: "Tiles, cabinets and fittings in place", whenUr: "ٹائلیں، کیبنٹ اور فٹنگ لگ گئی" },
  { pct: 15, en: "You check and sign", ur: "آپ کی منظوری", whenEn: "After we fix everything on your list", whenUr: "آپ کی بتائی ہر کمی دور کرنے کے بعد" },
];

/** Splits a total by stage percentages; the last stage takes the rounding so the sum is always exact. */
export function splitStages(total: number, pcts: number[]) {
  const out = pcts.map((p) => round((total * p) / 100, 100));
  out[out.length - 1] = total - out.slice(0, -1).reduce((a, b) => a + b, 0);
  return out;
}

export const COMPARE: Record<Room, { en: string; ur: string; cells: [string, string][] }[]> = {
  bathroom: [
    { en: "Tiles", ur: "ٹائلیں", cells: [["Local tiles to 7 ft", "مقامی ٹائل، 7 فٹ تک"], ["Full height, better grade", "چھت تک، بہتر معیار"], ["Large porcelain, full height", "بڑی پورسلین، چھت تک"]] },
    { en: "Commode and basin", ur: "کموڈ اور بیسن", cells: [["Two-piece commode, basin", "ٹو پیس کموڈ، بیسن"], ["One-piece commode, vanity", "ون پیس کموڈ، وینٹی"], ["Wall-hung, stone-top vanity", "وال ہنگ، پتھر والی وینٹی"]] },
    { en: "Taps and shower", ur: "نل اور شاور", cells: [["Chrome set, Muslim shower", "کروم سیٹ، مسلم شاور"], ["Mixer set, brand warranty", "مکسر سیٹ، برانڈ وارنٹی"], ["Concealed mixer, rain shower", "کنسیلڈ مکسر، رین شاور"]] },
    { en: "Electrics", ur: "بجلی", cells: [["Light, exhaust, geyser point", "لائٹ، ایگزاسٹ، گیزر پوائنٹ"], ["Plus mirror light", "ساتھ آئینے کی لائٹ"], ["Plus ceiling lights", "ساتھ سیلنگ لائٹس"]] },
  ],
  kitchen: [
    { en: "Cabinets", ur: "کیبنٹ", cells: [["Laminate sheet", "لیمینیٹ شیٹ"], ["UV sheet, soft close", "یو وی شیٹ، سافٹ کلوز"], ["Acrylic, made to measure", "ایکرلک، ناپ کے مطابق"]] },
    { en: "Worktop", ur: "کاؤنٹر", cells: [["Local marble", "مقامی ماربل"], ["Granite", "گرینائٹ"], ["Quartz or best granite", "کوارٹز یا اعلیٰ گرینائٹ"]] },
    { en: "Wall tiles", ur: "دیوار کی ٹائلیں", cells: [["Behind the counter", "کاؤنٹر کے پیچھے"], ["Counter to cabinets", "کاؤنٹر سے کیبنٹ تک"], ["Large tiles, few joints", "بڑی ٹائلیں، کم جوڑ"]] },
    { en: "Electrics", ur: "بجلی", cells: [["Sockets, light, exhaust", "ساکٹ، لائٹ، ایگزاسٹ"], ["Plus hood and oven point", "ساتھ ہڈ اور اوون پوائنٹ"], ["Plus cabinet lights", "ساتھ کیبنٹ لائٹس"]] },
  ],
};
export const roomName = (r: Room, lang: Lang) => (r === "kitchen" ? (lang === "ur" ? "کچن" : "kitchen") : lang === "ur" ? "باتھ روم" : "bathroom");

/** First lines for a quote, as shares of the estimate, so the office only has to correct them. */
export const QUOTE_LINES: Record<Room, [string, string, number][]> = {
  bathroom: [
    ["Remove old tiles and fittings, take away the rubble", "پرانی ٹائلیں اور فٹنگ نکالنا، ملبہ اٹھانا", 0.08], ["New water and waste pipes, pressure tested", "پانی اور نکاسی کے نئے پائپ، پریشر ٹیسٹ کے ساتھ", 0.14],
    ["Wiring, light, exhaust fan and geyser point", "وائرنگ، لائٹ، ایگزاسٹ فین اور گیزر پوائنٹ", 0.1], ["Waterproofing", "واٹر پروفنگ", 0.06], ["Tiles, walls and floor, with fixing", "دیوار اور فرش کی ٹائلیں، لگوائی سمیت", 0.3],
    ["Commode, basin and vanity", "کموڈ، بیسن اور وینٹی", 0.17], ["Taps, shower and accessories", "نل، شاور اور دیگر سامان", 0.1], ["Paint, sealing and cleaning", "رنگ، سیلنگ اور صفائی", 0.05],
  ],
  kitchen: [
    ["Remove the old kitchen, take away the rubble", "پرانا کچن نکالنا، ملبہ اٹھانا", 0.05], ["Water and waste points moved or renewed", "پانی اور نکاسی کے پوائنٹ بدلنا یا نئے لگانا", 0.07], ["Wiring, sockets, hood and lights", "وائرنگ، ساکٹ، ہڈ اور لائٹیں", 0.09],
    ["Cabinets, fitted", "کیبنٹ، لگوائی سمیت", 0.42], ["Worktop, cut and fitted", "کاؤنٹر ٹاپ، کٹائی اور لگوائی سمیت", 0.17], ["Wall tiles, with fixing", "دیوار کی ٹائلیں، لگوائی سمیت", 0.1], ["Sink and mixer tap", "سنک اور مکسر نل", 0.06], ["Paint and cleaning", "رنگ اور صفائی", 0.04],
  ],
};
export function quoteLines(room: Room, size: number, level: number, lang: Lang = "en") {
  const { mid } = estimate(room, size, level);
  return QUOTE_LINES[room].map(([en, ur, share]) => ({ name: lang === "ur" ? ur : en, qty: 1, price: round(mid * share, 500) }));
}
