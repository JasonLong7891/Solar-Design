import { describe, expect, it } from "vitest";
import { DEFAULT_DESIGN, DEFAULT_RATES, cleanRates, decodeDesign, encodeDesign, hasLoad, missingLoad, preset, quote, size } from "../lib/solar";

describe("solar sizing", () => {
  it("sizes the starter home sensibly", () => {
    const s = size(DEFAULT_DESIGN);
    expect(s.dailyKwh).toBeGreaterThan(15);
    expect(s.dailyKwh).toBeLessThan(30);
    expect(s.pvKw).toBeGreaterThan(4);
    expect(s.pvKw).toBeLessThan(8);
    expect(s.inverterKw).toBeGreaterThanOrEqual(4);
    expect(s.batteryKwh).toBeGreaterThan(1);
    expect(s.panels * s.panelW / 1000).toBeCloseTo(s.pvKw, 1);
  });
  it("needs no battery on-grid and a bigger array off-grid", () => {
    const on = size({ ...DEFAULT_DESIGN, type: "on-grid" });
    const off = size({ ...DEFAULT_DESIGN, type: "off-grid" });
    expect(on.batteryKwh).toBe(0);
    expect(off.pvKw).toBeGreaterThan(on.pvKw);
    expect(off.batteryKwh).toBeGreaterThan(on.batteryKwh);
    expect(off.exportedUnits).toBe(0);
  });
  it("counts only the biggest short-burst appliance as running at once", () => {
    const s = size({ ...DEFAULT_DESIGN, appliances: [
      { ...preset("iron"), qty: 1, dayHours: 1, nightHours: 0 },
      { ...preset("kettle"), qty: 1, dayHours: 1, nightHours: 0 },
    ] });
    expect(s.runningW).toBe(1500);
  });
  it("prices a quote from the market rates", () => {
    const q = quote(DEFAULT_DESIGN);
    expect(q.total).toBeGreaterThan(500_000);
    expect(q.lines.find((l) => l.kind === "battery")).toBeTruthy();
    expect(q.total).toBe(q.lines.reduce((t, l) => t + l.total, 0));
    const dearer = quote(DEFAULT_DESIGN, { ...DEFAULT_RATES, panelPerWatt: 60 });
    expect(dearer.total).toBeGreaterThan(q.total);
    expect(quote({ ...DEFAULT_DESIGN, type: "off-grid" }).lines.some((l) => l.kind === "net-billing")).toBe(false);
  });
  it("cleans saved prices", () => {
    const r = cleanRates({ panelPerWatt: 50, inverterPerKw: { hybrid: -5 }, transport: "abc", updated: "  Jan 2027 " });
    expect(r.panelPerWatt).toBe(50);
    expect(r.inverterPerKw.hybrid).toBe(DEFAULT_RATES.inverterPerKw.hybrid);
    expect(r.transport).toBe(DEFAULT_RATES.transport);
    expect(r.updated).toBe("Jan 2027");
    expect(cleanRates(null)).toEqual(DEFAULT_RATES);
  });
  it("round-trips a design through the address bar", () => {
    const d = decodeDesign(encodeDesign(DEFAULT_DESIGN))!;
    expect(d.appliances.length).toBe(DEFAULT_DESIGN.appliances.length);
    expect(size(d)).toEqual(size(DEFAULT_DESIGN));
    expect(decodeDesign("not-valid!!")).toBeNull();
  });
});

import { DEFAULT_SITE, mountFor, nearestCity, parseLocation, planFor } from "../lib/solar";
import { checkSite } from "../lib/site-check";

describe("empty designs", () => {
  it("has nothing to size with no appliances or no hours", () => {
    const none = { ...DEFAULT_DESIGN, appliances: [] };
    expect(hasLoad(none)).toBe(false);
    expect(missingLoad(none)).toMatch(/Add your appliances/);
    const noHours = { ...DEFAULT_DESIGN, appliances: [{ ...preset("fan"), qty: 2, dayHours: 0, nightHours: 0, backup: false }] };
    expect(hasLoad(noHours)).toBe(false);
    expect(missingLoad(noHours)).toMatch(/hours/);
    expect(missingLoad(DEFAULT_DESIGN)).toBeNull();
  });

  it("sizes a small home to what it really uses", () => {
    const washer = { ...DEFAULT_DESIGN, appliances: [{ ...preset("washer"), qty: 1, dayHours: 4, nightHours: 2, backup: false }] };
    const s = size(washer);
    expect(s.dailyKwh).toBe(3);
    expect(s.panels).toBe(2); // 3 units a day in Lahore needs about 0.8 kW
    expect(s.pvKw).toBe(1.17);
    expect(s.inverterKw).toBe(1);
    const oneLight = size({ ...DEFAULT_DESIGN, type: "on-grid", appliances: [{ ...preset("led"), qty: 2, dayHours: 0, nightHours: 5, backup: false }] });
    expect(oneLight.panels).toBe(1);
    // more use, bigger system: nothing is stuck at a fixed size
    const twoWashers = size({ ...washer, appliances: [{ ...washer.appliances[0], qty: 3 }] });
    expect(twoWashers.panels).toBeGreaterThan(s.panels);
    expect(quote(washer).notes.join(" ")).toMatch(/cost the same at any size/);
    expect(quote(DEFAULT_DESIGN).notes.join(" ")).not.toMatch(/cost the same at any size/);
  });
});

describe("monthly plan", () => {
  it("is offered from 10 kW, 30% down, flat service charge for one year, 12 payments", () => {
    expect(planFor(1_000_000, 9.9)).toBeNull();
    const p = planFor(1_000_000, 10)!;
    expect(p.down).toBe(300_000);
    expect(p.serviceCharge).toBe(84_000); // 12% of 700,000
    expect(p.monthly * 11 + p.last).toBe(784_000);
    expect(p.totalPayable).toBe(1_084_000);
    expect(p.months).toBe(12);
  });
});

describe("site check", () => {
  const big = { ...DEFAULT_DESIGN, appliances: DEFAULT_DESIGN.appliances.map((a) => ({ ...a, qty: a.qty * 2 })) };
  it("passes a roomy flat roof and flags a small one", () => {
    const s = size(DEFAULT_DESIGN);
    const roomy = checkSite({ ...DEFAULT_DESIGN, site: { ...DEFAULT_SITE, roofSqft: 2000, phase: "three", sanctionedKw: 10 } }, s);
    expect(roomy.items.find((i) => i.title === "Roof space")?.status).toBe("ok");
    const small = checkSite({ ...big, site: { ...DEFAULT_SITE, roofSqft: 200 } }, size(big));
    expect(small.verdict).toBe("no");
    expect(small.maxPanels).toBeGreaterThan(0);
  });
  it("chooses a raised structure when the roof is in use or floods", () => {
    expect(mountFor({ ...DEFAULT_SITE, roofInUse: true })).toBe("raised");
    expect(mountFor({ ...DEFAULT_SITE, floodRisk: true })).toBe("raised");
    expect(mountFor({ ...DEFAULT_SITE, roof: "tin", roofInUse: true })).toBe("tin");
    expect(mountFor({ ...DEFAULT_SITE, raised: "no", roofInUse: true })).toBe("flat");
    const q = quote({ ...DEFAULT_DESIGN, site: { ...DEFAULT_SITE, roofInUse: true } });
    expect(q.mount).toBe("raised");
    expect(q.lines.find((l) => l.kind === "structure")!.unitPrice).toBe(DEFAULT_RATES.structure.raised);
  });
  it("warns about sanctioned load and single phase on the grid", () => {
    const r = checkSite({ ...DEFAULT_DESIGN, site: { ...DEFAULT_SITE, phase: "single", sanctionedKw: 3 } }, size(DEFAULT_DESIGN));
    expect(r.items.find((i) => i.title === "Sanctioned load")?.status).toBe("warn");
    expect(r.items.some((i) => i.title === "Three-phase connection")).toBe(true);
    const off = checkSite({ ...DEFAULT_DESIGN, type: "off-grid", site: { ...DEFAULT_SITE, phase: "single" } }, size({ ...DEFAULT_DESIGN, type: "off-grid" }));
    expect(off.items.some((i) => i.title === "Three-phase connection")).toBe(false);
  });
  it("reads locations and finds the nearest city", () => {
    expect(parseLocation("https://www.google.com/maps/place/x/@31.5204,74.3587,15z")).toEqual({ lat: 31.5204, lng: 74.3587 });
    expect(parseLocation("24.86, 67.01")).toEqual({ lat: 24.86, lng: 67.01 });
    expect(parseLocation("Gulberg Lahore")).toBeNull();
    expect(nearestCity(31.52, 74.36).city.name).toBe("Lahore");
    expect(nearestCity(24.9, 67.1).city.name).toBe("Karachi");
  });
  it("keeps the site in the design code", () => {
    const d = { ...DEFAULT_DESIGN, site: { ...DEFAULT_SITE, area: "DHA Phase 5", lat: 31.47, lng: 74.41, roofSqft: 1200, roofInUse: true } };
    expect(decodeDesign(encodeDesign(d))?.site).toEqual(d.site);
  });
});
