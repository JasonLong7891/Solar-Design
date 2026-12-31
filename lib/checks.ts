import { service } from "./services";
import type { Item } from "./services";
import type { Tests } from "./schema";

/** The steps a technician ticks before a job can be closed. */
export interface Check { id: string; en: string; ur: string }
const COVERS: Check = { id: "covers", en: "Shoe covers on, dust sheet down", ur: "جوتوں پر کور، نیچے چادر بچھائی" };
const OFF: Check = { id: "off", en: "Power off at the breaker, and locked or taped", ur: "بریکر بند کیا، اور تالا یا ٹیپ لگائی" };
const DEAD: Check = { id: "dead", en: "Tester checked, and the wires are dead", ur: "ٹیسٹر چیک کیا، تاروں میں کرنٹ نہیں" };
const TIGHT: Check = { id: "tight", en: "Joints tight, covers back on, power back on", ur: "جوڑ کسے، ڈھکن لگائے، بجلی بحال کی" };
const DRY: Check = { id: "dry", en: "Water back on, no drips after 5 minutes", ur: "پانی کھولا، 5 منٹ بعد بھی کوئی رساؤ نہیں" };
const CLEAN: Check = { id: "clean", en: "Area clean, photo sent to the office", ur: "جگہ صاف کی، تصویر دفتر کو بھیجی" };

export function checksFor(items: Pick<Item, "id">[]): Check[] {
  const cats = new Set(items.map((i) => (i.id === "home" ? "electric" : service(i.id)?.cat)));
  const motor = items.some((i) => ["motor", "motor_repair", "motor_auto", "geyser"].includes(i.id));
  const electric = cats.has("electric") || motor || !items.length, water = cats.has("water") || cats.has("bath");
  return [COVERS, ...(electric ? [OFF, DEAD, TIGHT] : []), ...(water ? [DRY] : []), CLEAN];
}
export const needsTests = (items: Pick<Item, "id">[]) => items.some((i) => i.id === "home" || service(i.id)?.test);

/** What a reading has to be. Trip time only matters where a safety breaker (RCD) is fitted. */
export const LIMITS = { insulation: 1, earth: 5, trip: 300 };
export function testResult(t: Tests) {
  const insulation = t.insulation == null ? null : t.insulation >= LIMITS.insulation;
  const earth = t.earth == null ? null : t.earth <= LIMITS.earth;
  const trip = t.trip == null ? null : t.trip <= LIMITS.trip;
  return { insulation, earth, trip, ok: insulation === true && earth === true && trip !== false };
}
