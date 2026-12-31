/**
 * The price list. `price` is the labour price in rupees; parts are charged at the shop's price with the receipt.
 * Defaults follow what Mahir Company lists for Multan and Pakistan (checked 31 December 2026), except the ones
 * marked "estimate". Change any price in the office under Prices; no code change needed.
 */
export type Category = "electric" | "water" | "bath";
export interface Service {
  id: string; cat: Category; icon: string; en: string; ur: string; descEn?: string; descUr?: string;
  price: number;
  /** "from" prices: the technician confirms the final price before starting. */
  from?: boolean;
  /** Work on circuits: the technician must record test readings. */
  test?: boolean;
  popular?: boolean;
}

export const CATEGORIES: { id: Category; en: string; ur: string }[] = [
  { id: "electric", en: "Electrical", ur: "بجلی" },
  { id: "water", en: "Water and motors", ur: "پانی اور موٹر" },
  { id: "bath", en: "Bathroom and kitchen fittings", ur: "باتھ روم اور کچن فٹنگ" },
];

export const SERVICES: Service[] = [
  { id: "fault", cat: "electric", icon: "zap", en: "Find an electrical fault", ur: "بجلی کی خرابی کی جانچ", descEn: "Breaker trips, no power, sparks or a burning smell", descUr: "بریکر گرنا، بجلی نہ آنا، چنگاری یا جلنے کی بو", price: 1000, test: true, popular: true },
  { id: "fan_install", cat: "electric", icon: "fan", en: "Ceiling fan fitted", ur: "چھت کا پنکھا لگانا", descEn: "Per fan, on an existing hook", descUr: "فی پنکھا، پہلے سے لگے ہک پر", price: 900, popular: true },
  { id: "fan_repair", cat: "electric", icon: "fan", en: "Ceiling fan repair", ur: "پنکھے کی مرمت", descEn: "Slow, noisy or not starting", descUr: "آہستہ چلے، آواز کرے یا نہ چلے", price: 800 },
  { id: "exhaust", cat: "electric", icon: "fan", en: "Exhaust fan fitted", ur: "ایگزاسٹ فین لگانا", descEn: "Into a hole that is already there", descUr: "پہلے سے بنے ہوئے سوراخ میں", price: 900 },
  { id: "light", cat: "electric", icon: "light", en: "LED or fancy light fitted", ur: "ایل ای ڈی یا فینسی لائٹ لگانا", descEn: "Per light, wiring already there", descUr: "فی لائٹ، وائرنگ پہلے سے ہو", price: 800 },
  { id: "socket", cat: "electric", icon: "plug", en: "Switch or socket replaced", ur: "سوئچ یا ساکٹ کی تبدیلی", descEn: "Per switch or socket", descUr: "فی سوئچ یا ساکٹ", price: 800, popular: true },
  { id: "power", cat: "electric", icon: "cable", en: "New point for AC, geyser or oven", ur: "اے سی، گیزر یا اوون کا نیا پوائنٹ", descEn: "Its own breaker and wire from the DB", descUr: "ڈی بی سے الگ بریکر اور تار", price: 2500, from: true, test: true }, // estimate
  { id: "breaker", cat: "electric", icon: "breaker", en: "Breaker replaced", ur: "بریکر کی تبدیلی", descEn: "Single phase", descUr: "سنگل فیز", price: 900, from: true, test: true },
  { id: "db", cat: "electric", icon: "breaker", en: "New distribution box (DB)", ur: "نیا ڈی بی باکس", descEn: "Single phase", descUr: "سنگل فیز", price: 2200, from: true, test: true },
  { id: "changeover", cat: "electric", icon: "toggle", en: "Generator changeover switch", ur: "جنریٹر چینج اوور", descEn: "WAPDA and generator, safely separated", descUr: "واپڈا اور جنریٹر الگ الگ، محفوظ طریقے سے", price: 1500, from: true, test: true },
  { id: "ups", cat: "electric", icon: "battery", en: "UPS or inverter fitted", ur: "یو پی ایس یا انورٹر لگانا", descEn: "UPS wiring already there", descUr: "یو پی ایس کی وائرنگ پہلے سے ہو", price: 1800, from: true, popular: true },
  { id: "tv", cat: "electric", icon: "tv", en: "TV fixed to the wall", ur: "ٹی وی دیوار پر لگانا", descEn: "Up to 42 inch", descUr: "42 انچ تک", price: 1500, from: true },
  { id: "earthing", cat: "electric", icon: "shield", en: "New earthing", ur: "نئی ارتھنگ", descEn: "Bore, rod and test reading", descUr: "بور، راڈ اور ٹیسٹ ریڈنگ", price: 12000, from: true, test: true }, // estimate
  { id: "check", cat: "electric", icon: "gauge", en: "Full home wiring check", ur: "پورے گھر کی وائرنگ کی جانچ", descEn: "Load, earthing and loose joints, with a written report", descUr: "لوڈ، ارتھنگ اور ڈھیلے جوڑ، تحریری رپورٹ کے ساتھ", price: 3500, test: true, popular: true }, // estimate

  { id: "motor", cat: "water", icon: "motor", en: "Water motor fitted", ur: "پانی کی موٹر لگانا", price: 1350, from: true, popular: true },
  { id: "motor_repair", cat: "water", icon: "motor", en: "Water motor repair", ur: "پانی کی موٹر کی مرمت", descEn: "Not lifting water, noisy or tripping", descUr: "پانی نہ اٹھائے، آواز کرے یا بریکر گرائے", price: 1000, from: true },
  { id: "motor_auto", cat: "water", icon: "toggle", en: "Automatic tank switch", ur: "ٹینکی کا آٹومیٹک سوئچ", descEn: "The motor stops when the tank is full", descUr: "ٹینکی بھرتے ہی موٹر بند", price: 900, from: true },
  { id: "leak", cat: "water", icon: "drop", en: "Water leak found and fixed", ur: "پانی کا رساؤ ڈھونڈنا اور ٹھیک کرنا", price: 900, from: true, popular: true },
  { id: "drain", cat: "water", icon: "waves", en: "Blocked drain cleared", ur: "بند نالی کھولنا", price: 1200, from: true },
  { id: "geyser", cat: "water", icon: "flame", en: "Electric geyser fitted", ur: "بجلی کا گیزر لگانا", descEn: "Point and pipes already there", descUr: "پوائنٹ اور پائپ پہلے سے ہوں", price: 1800, from: true, test: true }, // estimate

  { id: "tap", cat: "bath", icon: "tap", en: "Tap replaced", ur: "نل کی تبدیلی", descEn: "Per tap", descUr: "فی نل", price: 900 },
  { id: "mixer", cat: "bath", icon: "tap", en: "Mixer tap fitted", ur: "مکسر نل لگانا", price: 950 },
  { id: "mshower", cat: "bath", icon: "shower", en: "Muslim shower replaced", ur: "مسلم شاور کی تبدیلی", price: 950, popular: true },
  { id: "shower", cat: "bath", icon: "shower", en: "Bath shower set fitted", ur: "شاور سیٹ لگانا", price: 1800, from: true },
  { id: "basin", cat: "bath", icon: "bath", en: "Washbasin fitted", ur: "واش بیسن لگانا", price: 1500, from: true },
  { id: "sink", cat: "bath", icon: "tap", en: "Kitchen sink fitted", ur: "کچن کا سنک لگانا", price: 1800, from: true },
  { id: "commode", cat: "bath", icon: "toilet", en: "Commode fitted", ur: "کموڈ لگانا", price: 2800, from: true },
  { id: "flush", cat: "bath", icon: "toilet", en: "Flush tank repair", ur: "فلش ٹینک کی مرمت", price: 1350 },
];

/** Yearly and monthly plans. All estimates: set your own in the office. */
export const PLANS = {
  home: 6000, // a year
  biz_basic: 5000, biz_standard: 10000, biz_priority: 20000, // a month, per site
};
export type PlanId = keyof typeof PLANS;

/** A price saved from the office, or the default. */
export type Prices = Record<string, number>;
export const DEFAULT_PRICES: Prices = { ...Object.fromEntries(SERVICES.map((s) => [s.id, s.price])), ...PLANS };

export function cleanPrices(v: unknown): Prices {
  const out = { ...DEFAULT_PRICES };
  if (v && typeof v === "object") for (const [k, n] of Object.entries(v)) if (k in out && typeof n === "number" && Number.isFinite(n) && n >= 0 && n <= 10_000_000) out[k] = Math.round(n);
  return out;
}

export const service = (id: string) => SERVICES.find((s) => s.id === id);

export interface Item { id: string; en: string; ur: string; qty: number; price: number; from?: boolean }
export const itemsTotal = (items: { qty: number; price: number }[]) => items.reduce((a, i) => a + i.qty * i.price, 0);

/** Turns { fan_install: 2 } into priced lines; ignores anything not on the price list. */
export function toItems(cart: unknown, prices: Prices): Item[] {
  if (!cart || typeof cart !== "object") return [];
  return SERVICES.flatMap((s) => {
    const qty = Math.floor(Number((cart as Record<string, unknown>)[s.id]));
    return Number.isFinite(qty) && qty > 0 ? [{ id: s.id, en: s.en, ur: s.ur, qty: Math.min(qty, 20), price: prices[s.id], ...(s.from ? { from: true } : {}) }] : [];
  });
}
