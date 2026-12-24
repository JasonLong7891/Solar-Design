import { describe, expect, it } from "vitest";
import { DEFAULT_DESIGN, DEFAULT_RATES, cleanRates, decodeDesign, encodeDesign, preset, quote, size } from "../lib/solar";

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
