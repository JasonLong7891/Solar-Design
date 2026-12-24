/**
 * Home solar sizing and pricing. Pure functions, used by the pages, the admin and the tests.
 *
 * Sizing, in short:
 *   daily energy (kWh)   = sum of watts x quantity x hours a day
 *   panel size (kW)      = daily energy / (city peak sun hours x 0.8 losses)
 *   inverter (kW)        = max(load that can run at once x 1.25, panel kW / 1.3), rounded up to a standard size
 *   battery (kWh)        = backup load x backup hours / (0.9 depth of discharge x 0.95 inverter efficiency)
 */

export type SystemType = "on-grid" | "hybrid" | "off-grid";

export interface Appliance {
  key: string;
  name: string;
  watts: number;
  qty: number;
  dayHours: number; // 7am to 6pm
  nightHours: number;
  /** Start-up current as a multiple of running watts: motors and non-inverter ACs. */
  surge?: number;
  /** Short bursts (iron, microwave, kettle, pump): only the biggest one is counted as running at once. */
  intermittent?: boolean;
  /** Keep running on battery during load shedding. */
  backup?: boolean;
}

export interface DesignInput {
  appliances: Appliance[];
  city: string;
  type: SystemType;
  backupHours: number;
  gridPrice: number; // Rs per unit on your bill
  buybackPrice: number; // Rs per exported unit under net billing
  site?: SiteInput;
}

export type RoofType = "flat" | "sloped" | "tin" | "ground" | "unknown";
export type MountType = "flat" | "raised" | "tin" | "sloped" | "ground";

/** What the customer tells us about the place the panels will go. Every field is optional. */
export interface SiteInput {
  area: string; // neighbourhood or address
  lat?: number;
  lng?: number;
  roof: RoofType;
  roofSqft: number; // 0 = not known
  floors: number; // storeys above ground
  roofInUse: boolean; // water tanks, drying clothes, sitting or parking under the panels
  shade: "none" | "some" | "heavy";
  phase: "single" | "three" | "unknown";
  sanctionedKw: number; // from the electricity bill, 0 = not known
  floodRisk: boolean;
  roofOld: boolean; // cracks, leaks or an old roof
  raised: "auto" | "yes" | "no"; // the customer's own choice of a raised structure
}

export const DEFAULT_SITE: SiteInput = { area: "", roof: "flat", roofSqft: 0, floors: 2, roofInUse: false, shade: "none", phase: "unknown", sanctionedKw: 0, floodRisk: false, roofOld: false, raised: "auto" };

/** Approximate yearly average peak sun hours on a tilted roof. */
export interface City { name: string; psh: number; lat: number; lng: number; coastal?: boolean; smog?: boolean; dust?: boolean; cold?: boolean }
export const CITIES: City[] = [
  { name: "Lahore", psh: 4.8, lat: 31.55, lng: 74.34, smog: true }, { name: "Karachi", psh: 5.3, lat: 24.86, lng: 67.01, coastal: true },
  { name: "Islamabad", psh: 4.7, lat: 33.68, lng: 73.05 }, { name: "Rawalpindi", psh: 4.7, lat: 33.6, lng: 73.04 },
  { name: "Faisalabad", psh: 5.0, lat: 31.42, lng: 73.08, smog: true }, { name: "Multan", psh: 5.2, lat: 30.2, lng: 71.47, smog: true, dust: true },
  { name: "Gujranwala", psh: 4.8, lat: 32.16, lng: 74.19, smog: true }, { name: "Sialkot", psh: 4.7, lat: 32.49, lng: 74.53, smog: true },
  { name: "Bahawalpur", psh: 5.3, lat: 29.4, lng: 71.68, dust: true }, { name: "Peshawar", psh: 4.8, lat: 34.01, lng: 71.58 },
  { name: "Hyderabad", psh: 5.4, lat: 25.4, lng: 68.37, dust: true }, { name: "Sukkur", psh: 5.3, lat: 27.7, lng: 68.86, dust: true },
  { name: "Quetta", psh: 5.8, lat: 30.18, lng: 66.99, cold: true }, { name: "Gwadar", psh: 5.8, lat: 25.13, lng: 62.32, coastal: true, dust: true },
];

/** Nearest city to a point, and how far away it is in km. */
export function nearestCity(lat: number, lng: number): { city: City; km: number } {
  const rad = Math.PI / 180;
  const dist = (c: City) => {
    const a = Math.sin(((c.lat - lat) * rad) / 2) ** 2 + Math.cos(lat * rad) * Math.cos(c.lat * rad) * Math.sin(((c.lng - lng) * rad) / 2) ** 2;
    return 6371 * 2 * Math.asin(Math.sqrt(a));
  };
  let best = CITIES[0], km = dist(best);
  for (const c of CITIES) { const d = dist(c); if (d < km) { best = c; km = d; } }
  return { city: best, km: Math.round(km) };
}

/** Reads a latitude and longitude from a Google Maps link or "31.52, 74.35". */
export function parseLocation(text: string): { lat: number; lng: number } | null {
  const t = text.trim();
  const m = t.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) ?? t.match(/[?&](?:q|query|ll)=(-?\d+\.\d+),\s*(-?\d+\.\d+)/) ?? t.match(/^(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)$/);
  if (!m) return null;
  const lat = Number(m[1]), lng = Number(m[2]);
  return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat, lng } : null;
}

export const PERFORMANCE_RATIO = 0.8;
export const BATTERY_DOD = 0.9;
export const INVERTER_EFF = 0.95;
export const DEFAULT_PANEL_W = 585;
export const SQFT_PER_PANEL = 32; // a 585 W panel is about 2.6 m2, plus walking space

/** The same limits everywhere: the calculator, the saved link and the sizing, so they always give the same numbers. */
export const LIMITS = { watts: 20_000, qty: 100, dayHours: 11, nightHours: 13, backupHours: 24, gridPrice: 200, buybackPrice: 100, appliances: 60 } as const;
const clamp = (x: number, lo: number, hi: number) => (Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : lo);

/** A design with every number inside LIMITS. */
export function cleanDesign(d: DesignInput): DesignInput {
  return {
    ...d,
    appliances: d.appliances.slice(0, LIMITS.appliances).map((a) => ({
      ...a, watts: clamp(a.watts, 0, LIMITS.watts), qty: Math.round(clamp(a.qty, 0, LIMITS.qty)),
      dayHours: clamp(a.dayHours, 0, LIMITS.dayHours), nightHours: clamp(a.nightHours, 0, LIMITS.nightHours),
    })),
    backupHours: clamp(d.backupHours, 0, LIMITS.backupHours), gridPrice: clamp(d.gridPrice, 0, LIMITS.gridPrice), buybackPrice: clamp(d.buybackPrice, 0, LIMITS.buybackPrice),
  };
}

/** "15 kW", or "2 x 25 kW" when inverters run in parallel. */
export const inverterText = (s: Pick<Sizing, "inverterCount" | "inverterEachKw" | "inverterKw">) => (s.inverterCount > 1 ? `${s.inverterCount} x ${s.inverterEachKw} kW` : `${s.inverterKw} kW`);
const INVERTER_SIZES = [1, 1.5, 2, 3, 3.6, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30];

/** Typical average running watts (fridges and inverter ACs cycle, so they draw less than the label's maximum). */
export const APPLIANCE_PRESETS: Omit<Appliance, "qty" | "dayHours" | "nightHours" | "backup">[] = [
  { key: "fan", name: "Ceiling fan", watts: 80 },
  { key: "dc-fan", name: "DC inverter fan", watts: 35 },
  { key: "led", name: "LED bulb", watts: 12 },
  { key: "tube", name: "LED tube light", watts: 20 },
  { key: "fridge", name: "Refrigerator", watts: 150, surge: 3 },
  { key: "freezer", name: "Deep freezer", watts: 180, surge: 3 },
  { key: "ac1", name: "Inverter AC 1 ton", watts: 800, surge: 1.5 },
  { key: "ac15", name: "Inverter AC 1.5 ton", watts: 1100, surge: 1.5 },
  { key: "ac2", name: "Inverter AC 2 ton", watts: 1500, surge: 1.5 },
  { key: "ac15n", name: "Non-inverter AC 1.5 ton", watts: 1800, surge: 3 },
  { key: "cooler", name: "Air cooler", watts: 180 },
  { key: "tv", name: "LED TV", watts: 100 },
  { key: "router", name: "Wi-Fi router", watts: 15 },
  { key: "laptop", name: "Laptop", watts: 65 },
  { key: "pc", name: "Desktop computer", watts: 300 },
  { key: "washer", name: "Washing machine", watts: 500, surge: 2, intermittent: true },
  { key: "iron", name: "Iron", watts: 1000, intermittent: true },
  { key: "microwave", name: "Microwave oven", watts: 1200, intermittent: true },
  { key: "kettle", name: "Electric kettle", watts: 1500, intermittent: true },
  { key: "motor05", name: "Water motor 0.5 HP", watts: 375, surge: 3, intermittent: true },
  { key: "motor1", name: "Water motor 1 HP", watts: 750, surge: 3, intermittent: true },
  { key: "geyser", name: "Electric geyser", watts: 2000, intermittent: true },
];

/** A typical 2-3 bedroom house, used as the starting point of the calculator. */
export const STARTER_HOME: Appliance[] = [
  { ...preset("fan"), qty: 5, dayHours: 8, nightHours: 8, backup: true },
  { ...preset("led"), qty: 10, dayHours: 0, nightHours: 6, backup: true },
  { ...preset("fridge"), qty: 1, dayHours: 11, nightHours: 13, backup: true },
  { ...preset("ac15"), qty: 1, dayHours: 6, nightHours: 4, backup: false },
  { ...preset("tv"), qty: 1, dayHours: 2, nightHours: 4, backup: true },
  { ...preset("router"), qty: 1, dayHours: 11, nightHours: 13, backup: true },
  { ...preset("motor05"), qty: 1, dayHours: 1, nightHours: 0, backup: false },
  { ...preset("iron"), qty: 1, dayHours: 0.5, nightHours: 0, backup: false },
];

export function preset(key: string) {
  const p = APPLIANCE_PRESETS.find((a) => a.key === key);
  if (!p) throw new Error(`unknown appliance ${key}`);
  return { ...p };
}

export const DEFAULT_DESIGN: DesignInput = { appliances: STARTER_HOME, city: "Lahore", type: "hybrid", backupHours: 4, gridPrice: 55, buybackPrice: 10 };

export interface Sizing {
  dailyKwh: number;
  dayKwh: number;
  nightKwh: number;
  monthlyUnits: number;
  runningW: number; // what can run at the same time
  surgeW: number;
  backupW: number;
  psh: number;
  panelW: number;
  panels: number;
  pvKw: number;
  inverterKw: number; // total
  inverterCount: number; // inverters in parallel, for big systems
  inverterEachKw: number;
  batteryKwh: number; // what gets installed: whole battery units
  batteryNeedKwh: number; // what the backup or the night actually needs
  batteryModules: number;
  roofSqft: number;
  monthlyGeneration: number;
  selfUsedUnits: number;
  exportedUnits: number;
  monthlySaving: number;
  notes: string[];
}

const round = (n: number, d = 1) => Math.round(n * 10 ** d) / 10 ** d;

/** True when there's something to size: at least one appliance with watts, a quantity and some hours. */
export function hasLoad(input: DesignInput): boolean {
  return input.appliances.some((a) => a.qty > 0 && a.watts > 0 && Math.max(0, a.dayHours) + Math.max(0, a.nightHours) > 0);
}

/** Why a design can't be sized yet, or null when it can. */
export function missingLoad(input: DesignInput): string | null {
  if (hasLoad(input)) return null;
  return input.appliances.some((a) => a.qty > 0 && a.watts > 0)
    ? "Set the day or night hours for your appliances to see your system."
    : "Add your appliances, or enter the units from your bill, to see your system.";
}

export function size(raw: DesignInput, panelW = DEFAULT_PANEL_W, batteryModuleKwh = 5): Sizing {
  const input = cleanDesign(raw);
  const list = input.appliances.filter((a) => a.qty > 0 && a.watts > 0);
  const wh = (a: Appliance, h: number) => a.watts * a.qty * h;
  const dayKwh = list.reduce((s, a) => s + wh(a, a.dayHours), 0) / 1000;
  const nightKwh = list.reduce((s, a) => s + wh(a, a.nightHours), 0) / 1000;
  const dailyKwh = dayKwh + nightKwh;

  const steady = list.filter((a) => !a.intermittent).reduce((s, a) => s + a.watts * a.qty, 0);
  const bursts = list.filter((a) => a.intermittent).map((a) => a.watts);
  const runningW = steady + (bursts.length ? Math.max(...bursts) : 0);
  const surgeW = runningW + Math.max(0, ...list.map((a) => (Math.max(1, a.surge ?? 1) - 1) * a.watts));
  const backupList = list.filter((a) => a.backup);
  const backupBursts = backupList.filter((a) => a.intermittent).map((a) => a.watts);
  const backupW = backupList.filter((a) => !a.intermittent).reduce((s, a) => s + a.watts * a.qty, 0) + (backupBursts.length ? Math.max(...backupBursts) : 0);
  // Energy to keep the ticked appliances going through load shedding: each one for the backup hours,
  // or for as long as it runs in a day if that's shorter (a water motor runs 1 hour, not all 4).
  const backupWh = backupList.reduce((s, a) => s + a.watts * a.qty * Math.min(input.backupHours, a.dayHours + a.nightHours), 0);

  const psh = CITIES.find((c) => c.name === input.city)?.psh ?? 4.8;
  const notes: string[] = [];

  // Off-grid has to cover battery losses and a margin for hazy days.
  const need = input.type === "off-grid" ? dayKwh + nightKwh / (BATTERY_DOD * INVERTER_EFF) * 1.0 : dailyKwh;
  const margin = input.type === "off-grid" ? 1.15 : 1;
  const rawKw = (need * margin) / (psh * PERFORMANCE_RATIO);
  // Sized to what the home actually uses, in whole panels.
  const panels = Math.max(1, Math.ceil((rawKw * 1000) / panelW));
  const pvKw = round((panels * panelW) / 1000, 2);

  const forLoad = (runningW * 1.25) / 1000;
  const forPanels = input.type === "off-grid" ? 0 : pvKw / 1.3;
  // Above the biggest single inverter, identical inverters run in parallel.
  const maxInv = INVERTER_SIZES[INVERTER_SIZES.length - 1];
  const pick = (kw: number) => {
    const count = Math.max(1, Math.ceil(kw / maxInv));
    return { count, each: INVERTER_SIZES.find((x) => x >= kw / count) ?? maxInv };
  };
  let inv = pick(Math.max(forLoad, forPanels));
  if (surgeW / 1000 > inv.count * inv.each * 2) {
    inv = pick(surgeW / 1000 / 2);
    notes.push("The inverter is one size up to handle the start-up surge of your motor or non-inverter AC.");
  }
  const inverterKw = round(inv.count * inv.each, 1);
  if (inv.count > 1) notes.push(`This needs ${inv.count} inverters of ${inv.each} kW working together.`);
  if (pvKw > 25) notes.push("Above 25 kW a NEPRA fee applies and we design it as a commercial plant. See our industrial solutions.");

  let storeKwh = 0;
  if (input.type === "hybrid") {
    storeKwh = backupWh / 1000 / (BATTERY_DOD * INVERTER_EFF);
    if (!backupList.length) notes.push("No appliance is ticked to run during load shedding, so no battery is included.");
    else if (!input.backupHours) notes.push("Backup hours are set to 0, so no battery is included.");
  } else if (input.type === "off-grid") {
    storeKwh = nightKwh / (BATTERY_DOD * INVERTER_EFF);
  }
  const batteryNeedKwh = round(storeKwh, 1);
  // Batteries come in whole units, so the battery installed is the need rounded up to whole units.
  const module = Math.max(1, batteryModuleKwh);
  const batteryModules = batteryNeedKwh > 0 ? Math.ceil(batteryNeedKwh / module) : 0;
  const batteryKwh = round(batteryModules * module, 1);
  if (batteryModules && batteryKwh - batteryNeedKwh >= 1) notes.push(`Batteries come in ${module} kWh units, so you get ${batteryKwh} kWh for the ${batteryNeedKwh} kWh you need. The extra covers longer load shedding.`);

  const monthlyGeneration = Math.round(pvKw * psh * PERFORMANCE_RATIO * 30);
  // Units used straight from the panels or the battery; the rest are exported (on-grid and hybrid only).
  const usable = Math.min(dailyKwh, dayKwh + Math.min(nightKwh, batteryKwh * BATTERY_DOD * INVERTER_EFF)) * 30;
  const selfUsedUnits = Math.round(Math.min(monthlyGeneration, input.type === "off-grid" ? dailyKwh * 30 : usable));
  const exportedUnits = input.type === "off-grid" ? 0 : Math.max(0, monthlyGeneration - selfUsedUnits);
  const monthlySaving = Math.round(selfUsedUnits * input.gridPrice + exportedUnits * input.buybackPrice);

  if (input.type === "on-grid" && nightKwh > dayKwh) notes.push("Most of your use is at night. Under net billing a hybrid system with a battery will save more.");
  if (input.type === "off-grid" && dailyKwh > 25) notes.push("Off-grid at this size needs a very large battery. A hybrid system usually costs much less.");

  return {
    dailyKwh: round(dailyKwh, 1), dayKwh: round(dayKwh, 1), nightKwh: round(nightKwh, 1), monthlyUnits: Math.round(dailyKwh * 30),
    runningW: Math.round(runningW), surgeW: Math.round(surgeW), backupW: Math.round(backupW), psh, panelW, panels, pvKw,
    inverterKw, inverterCount: inv.count, inverterEachKw: inv.each, batteryKwh, batteryNeedKwh, batteryModules,
    roofSqft: panels * SQFT_PER_PANEL, monthlyGeneration, selfUsedUnits, exportedUnits, monthlySaving, notes,
  };
}

/* ---------------------------------------------------------------------------------------------------------- */
/* Pricing                                                                                                     */
/* ---------------------------------------------------------------------------------------------------------- */

/** Market prices used in every quote. Pakistan, December 2026. Change them in the admin under Prices. */
export interface SolarRates {
  updated: string;
  panelPerWatt: number;
  inverterBase: Record<SystemType, number>;
  inverterPerKw: Record<SystemType, number>;
  batteryPerKwh: number;
  batteryModuleKwh: number;
  structure: Record<MountType, number>; // mounting structure per panel, by type
  cablesPerKw: number; // DC and AC cables, breakers, surge protection, distribution box, earthing
  labourPerKw: number;
  transport: number;
  netBilling: number; // bidirectional meter, DISCO application and paperwork (on-grid and hybrid)
  nepraFeePerKwAbove25: number;
  interestRatePct: number; // a year, for the 12-month plan
  downPaymentPct: number;
  installmentMinKw: number;
  industrialOtherPerKw: number; // inverters, structure, cabling, protection, labour and engineering for 25 kW-1 MW
}

export const PLAN_MONTHS = 12;

export const DEFAULT_RATES: SolarRates = {
  updated: "December 2026",
  panelPerWatt: 45,
  inverterBase: { "on-grid": 20_000, hybrid: 25_000, "off-grid": 20_000 },
  inverterPerKw: { "on-grid": 25_000, hybrid: 37_000, "off-grid": 30_000 },
  batteryPerKwh: 26_000,
  batteryModuleKwh: 5,
  structure: { flat: 7_000, raised: 16_000, tin: 5_500, sloped: 6_000, ground: 12_000 },
  cablesPerKw: 12_000,
  labourPerKw: 8_000,
  transport: 10_000,
  netBilling: 60_000,
  nepraFeePerKwAbove25: 1_000,
  interestRatePct: 12, // SBP policy rate, December 2026
  downPaymentPct: 30,
  installmentMinKw: 10,
  industrialOtherPerKw: 45_000,
};

/** Reads saved prices, falling back to the defaults for anything missing or invalid. */
export function cleanRates(v: unknown): SolarRates {
  const r = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  const n = (x: unknown, d: number) => (typeof x === "number" && Number.isFinite(x) && x >= 0 && x < 100_000_000 ? x : d);
  const per = (x: unknown, d: Record<SystemType, number>) => {
    const o = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;
    return { "on-grid": n(o["on-grid"], d["on-grid"]), hybrid: n(o.hybrid, d.hybrid), "off-grid": n(o["off-grid"], d["off-grid"]) };
  };
  const D = DEFAULT_RATES;
  const mounts = (x: unknown, d: Record<MountType, number>) => {
    const o = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;
    return { flat: n(o.flat, d.flat), raised: n(o.raised, d.raised), tin: n(o.tin, d.tin), sloped: n(o.sloped, d.sloped), ground: n(o.ground, d.ground) };
  };
  return {
    updated: typeof r.updated === "string" && r.updated.trim() ? r.updated.trim().slice(0, 40) : D.updated,
    panelPerWatt: n(r.panelPerWatt, D.panelPerWatt), inverterBase: per(r.inverterBase, D.inverterBase), inverterPerKw: per(r.inverterPerKw, D.inverterPerKw),
    batteryPerKwh: n(r.batteryPerKwh, D.batteryPerKwh), batteryModuleKwh: Math.max(1, n(r.batteryModuleKwh, D.batteryModuleKwh)),
    structure: mounts(r.structure, typeof r.structurePerPanel === "number" ? { ...D.structure, flat: r.structurePerPanel } : D.structure), cablesPerKw: n(r.cablesPerKw, D.cablesPerKw), labourPerKw: n(r.labourPerKw, D.labourPerKw),
    transport: n(r.transport, D.transport), netBilling: n(r.netBilling, D.netBilling), nepraFeePerKwAbove25: n(r.nepraFeePerKwAbove25, D.nepraFeePerKwAbove25),
    interestRatePct: Math.min(100, n(r.interestRatePct, D.interestRatePct)), downPaymentPct: Math.min(90, n(r.downPaymentPct, D.downPaymentPct)),
    installmentMinKw: n(r.installmentMinKw, D.installmentMinKw), industrialOtherPerKw: n(r.industrialOtherPerKw, D.industrialOtherPerKw),
  };
}

export interface QuoteLine {
  kind: "panels" | "inverter" | "battery" | "structure" | "cables" | "labour" | "transport" | "net-billing" | "nepra";
  label: string;
  detail?: string;
  qty: number;
  unitPrice: number;
  total: number;
}

export interface Quote { sizing: Sizing; lines: QuoteLine[]; equipment: number; installation: number; total: number; paybackYears: number | null; mount: MountType; plan: Plan | null; notes: string[] }

export const MOUNT_NAME: Record<MountType, string> = {
  flat: "Tilted structure on a flat roof (galvanised steel)",
  raised: "Raised (elevated) structure, about 8-10 ft, galvanised steel",
  tin: "Rail mounts bolted to a tin or metal-sheet roof",
  sloped: "Flush mounts following the roof slope",
  ground: "Ground-mount frames on concrete footings",
};

/** Which structure the site needs: the customer's choice, or what the roof calls for. */
export function mountFor(site?: SiteInput): MountType {
  if (!site) return "flat";
  if (site.roof === "ground") return "ground";
  if (site.roof === "tin") return "tin";
  if (site.roof === "sloped") return "sloped";
  if (site.raised === "yes") return "raised";
  if (site.raised === "no") return "flat";
  return site.roofInUse || site.floodRisk ? "raised" : "flat";
}

/**
 * 12-month plan, the same way the store's installments work: a down payment, then a flat service charge
 * on the rest (one year at the interest rate), paid in 12 equal monthly amounts; the last absorbs rounding.
 */
export interface Plan { months: number; ratePct: number; downPct: number; down: number; financed: number; serviceCharge: number; monthly: number; last: number; totalPayable: number }

export function planFor(total: number, pvKw: number, rates: SolarRates = DEFAULT_RATES): Plan | null {
  if (pvKw < rates.installmentMinKw || total <= 0) return null;
  const down = Math.ceil((total * rates.downPaymentPct) / 100);
  const financed = total - down;
  const serviceCharge = Math.round((financed * rates.interestRatePct) / 100);
  const financedTotal = financed + serviceCharge;
  const monthly = Math.floor(financedTotal / PLAN_MONTHS);
  return { months: PLAN_MONTHS, ratePct: rates.interestRatePct, downPct: rates.downPaymentPct, down, financed, serviceCharge, monthly, last: financedTotal - monthly * (PLAN_MONTHS - 1), totalPayable: down + financedTotal };
}

export function quote(raw: DesignInput, rates: SolarRates = DEFAULT_RATES): Quote {
  const input = cleanDesign(raw);
  const s = size(input, DEFAULT_PANEL_W, rates.batteryModuleKwh);
  const lines: QuoteLine[] = [];
  const add = (l: Omit<QuoteLine, "total">) => lines.push({ ...l, total: Math.round(l.qty * l.unitPrice) });
  const typeName = input.type === "on-grid" ? "on-grid" : input.type === "hybrid" ? "hybrid" : "off-grid";

  add({ kind: "panels", label: `Tier-1 ${s.panelW} W solar panel (N-type)`, detail: `${s.panels} x ${s.panelW} W = ${s.pvKw} kW`, qty: s.panels, unitPrice: s.panelW * rates.panelPerWatt });
  add({ kind: "inverter", label: `${s.inverterEachKw} kW ${typeName} inverter`, detail: s.inverterCount > 1 ? `${s.inverterCount} working together = ${s.inverterKw} kW` : undefined, qty: s.inverterCount, unitPrice: Math.round((rates.inverterBase[input.type] + rates.inverterPerKw[input.type] * s.inverterEachKw) / 500) * 500 });
  if (s.batteryModules > 0) {
    add({ kind: "battery", label: `${rates.batteryModuleKwh} kWh lithium (LiFePO4) battery`, detail: `${s.batteryModules} x ${rates.batteryModuleKwh} kWh = ${s.batteryKwh} kWh, for the ${s.batteryNeedKwh} kWh needed`, qty: s.batteryModules, unitPrice: rates.batteryModuleKwh * rates.batteryPerKwh });
  }
  const equipment = lines.reduce((t, l) => t + l.total, 0);
  const mount = mountFor(input.site);
  add({ kind: "structure", label: MOUNT_NAME[mount], detail: "per panel", qty: s.panels, unitPrice: rates.structure[mount] });
  add({ kind: "cables", label: "Cables, breakers, surge protection and earthing", detail: "per kW", qty: s.pvKw, unitPrice: rates.cablesPerKw });
  add({ kind: "labour", label: "Installation and commissioning", detail: "per kW", qty: s.pvKw, unitPrice: rates.labourPerKw });
  add({ kind: "transport", label: "Transport to site", qty: 1, unitPrice: rates.transport });
  if (input.type !== "off-grid") {
    add({ kind: "net-billing", label: "Net billing: bidirectional meter and DISCO application", qty: 1, unitPrice: rates.netBilling });
    if (s.pvKw > 25) add({ kind: "nepra", label: "NEPRA one-time fee (systems above 25 kW)", detail: "per kW", qty: s.pvKw, unitPrice: rates.nepraFeePerKwAbove25 });
  }
  const total = lines.reduce((t, l) => t + l.total, 0);
  const notes = [...s.notes];
  const fixed = lines.filter((l) => l.kind === "transport" || l.kind === "net-billing").reduce((t, l) => t + l.total, 0);
  if (total > 0 && fixed / total > 0.25) notes.push(`Transport${input.type !== "off-grid" ? " and the net billing paperwork" : ""} cost the same at any size (${rs(fixed)}), so they're a big part of a small system's price.`);
  return { sizing: s, lines, equipment, installation: total - equipment, total, paybackYears: s.monthlySaving > 0 ? round(total / s.monthlySaving / 12, 1) : null, mount, plan: planFor(total, s.pvKw, rates), notes };
}

/* ---------------------------------------------------------------------------------------------------------- */
/* Designs travel in the address bar (?d=...) so a quote can be shared and reopened.                            */
/* ---------------------------------------------------------------------------------------------------------- */

type Packed = [string, string, number, number, number, number, number, number, number, number]; // key name watts qty day night surge intermittent backup reserved

export function encodeDesign(d: DesignInput): string {
  const rows: Packed[] = d.appliances.map((a) => [a.key, a.name, a.watts, a.qty, a.dayHours, a.nightHours, a.surge ?? 1, a.intermittent ? 1 : 0, a.backup ? 1 : 0, 0]);
  const json = JSON.stringify({ c: d.city, t: d.type, b: d.backupHours, g: d.gridPrice, x: d.buybackPrice, a: rows, ...(d.site ? { s: d.site } : {}) });
  const b64 = typeof btoa === "function" ? btoa(unescape(encodeURIComponent(json))) : Buffer.from(json, "utf8").toString("base64");
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeDesign(s: string | null | undefined): DesignInput | null {
  if (!s || s.length > 12_000) return null;
  try {
    const b64 = s.replace(/-/g, "+").replace(/_/g, "/");
    const json = typeof atob === "function" ? decodeURIComponent(escape(atob(b64))) : Buffer.from(b64, "base64").toString("utf8");
    const v = JSON.parse(json);
    const num = (x: unknown, lo: number, hi: number, dflt: number) => (typeof x === "number" && Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : dflt);
    const type: SystemType = v.t === "on-grid" || v.t === "off-grid" ? v.t : "hybrid";
    const appliances: Appliance[] = (Array.isArray(v.a) ? v.a : []).slice(0, LIMITS.appliances).map((r: unknown[]) => ({
      key: String(r[0] ?? "custom").slice(0, 40), name: String(r[1] ?? "Appliance").slice(0, 60),
      watts: num(r[2], 0, LIMITS.watts, 0), qty: Math.round(num(r[3], 0, LIMITS.qty, 0)), dayHours: num(r[4], 0, LIMITS.dayHours, 0), nightHours: num(r[5], 0, LIMITS.nightHours, 0),
      surge: num(r[6], 1, 6, 1), intermittent: r[7] === 1, backup: r[8] === 1,
    }));
    const design: DesignInput = { appliances, city: CITIES.some((c) => c.name === v.c) ? v.c : "Lahore", type, backupHours: num(v.b, 0, LIMITS.backupHours, 4), gridPrice: num(v.g, 0, LIMITS.gridPrice, 55), buybackPrice: num(v.x, 0, LIMITS.buybackPrice, 10) };
    if (v.s && typeof v.s === "object") {
      const o = v.s as Record<string, unknown>;
      const pick = <T extends string>(x: unknown, ok: readonly T[], d: T): T => (ok.includes(x as T) ? (x as T) : d);
      design.site = {
        area: String(o.area ?? "").slice(0, 120),
        ...(typeof o.lat === "number" && typeof o.lng === "number" && Math.abs(o.lat) <= 90 && Math.abs(o.lng) <= 180 ? { lat: o.lat, lng: o.lng } : {}),
        roof: pick(o.roof, ["flat", "sloped", "tin", "ground", "unknown"] as const, "flat"), roofSqft: Math.round(num(o.roofSqft, 0, 2_000_000, 0)),
        floors: Math.round(num(o.floors, 0, 60, 2)), roofInUse: o.roofInUse === true, shade: pick(o.shade, ["none", "some", "heavy"] as const, "none"),
        phase: pick(o.phase, ["single", "three", "unknown"] as const, "unknown"), sanctionedKw: num(o.sanctionedKw, 0, 5000, 0),
        floodRisk: o.floodRisk === true, roofOld: o.roofOld === true, raised: pick(o.raised, ["auto", "yes", "no"] as const, "auto"),
      };
    }
    return design;
  } catch { return null; }
}

export function rs(n: number | null | undefined): string {
  const v = Math.round(Number(n ?? 0));
  return (v < 0 ? "-Rs " : "Rs ") + Math.abs(v).toLocaleString("en-PK");
}
