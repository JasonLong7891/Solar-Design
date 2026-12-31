import { describe, expect, it } from "vitest";
import { DEFAULT_PRICES, SERVICES, cleanPrices, itemsTotal, toItems } from "../lib/services";
import { ADVANCE_PCT, LEVELS, ROOMS, SIZES, STAGES, estimate, quoteLines, splitStages } from "../lib/renovate";
import { addDays, addMonths, dateText, isDate, projectDays, slotPassed, today, weekday, workingDays } from "../lib/time";
import { mobile, phoneText, waLink } from "../lib/phone";
import { cartLink, readCart } from "../lib/cart";
import { checksFor, needsTests, testResult } from "../lib/checks";
import { cleanBusiness, payAccounts, payWords } from "../lib/business";
import { MSG } from "../lib/messages";
import { makeT, rs } from "../lib/i18n";

describe("prices and bookings", () => {
  it("has one price and an Urdu name for every service", () => {
    expect(new Set(SERVICES.map((s) => s.id)).size).toBe(SERVICES.length);
    for (const s of SERVICES) { expect(s.price).toBeGreaterThan(0); expect(s.ur).toMatch(/[\u0600-\u06ff]/); if (s.descEn) expect(s.descUr).toMatch(/[\u0600-\u06ff]/); }
  });
  it("prices a cart from the saved prices, not from what the browser sent", () => {
    const items = toItems(readCart("fan_install:2,socket:1,hack:9,breaker:-3"), { ...DEFAULT_PRICES, fan_install: 1000 });
    expect(items.map((i) => [i.id, i.qty, i.price])).toEqual([["fan_install", 2, 1000], ["socket", 1, 800]]);
    expect(itemsTotal(items)).toBe(2800);
  });
  it("round-trips the cart link and caps silly quantities", () => {
    expect(readCart(cartLink({ tap: 3, fault: 0, leak: 1 }))).toEqual({ tap: 3, leak: 1 });
    expect(readCart("tap:9999").tap).toBe(20);
    expect(readCart(undefined)).toEqual({});
  });
  it("ignores bad saved prices", () => { const p = cleanPrices({ tap: NaN, leak: -5, drain: 1500, nope: 1 }); expect(p.tap).toBe(900); expect(p.leak).toBe(900); expect(p.drain).toBe(1500); expect(p).not.toHaveProperty("nope"); });
});

describe("kitchens and bathrooms", () => {
  it("takes a 30% advance and always adds up to the total", () => {
    expect(ADVANCE_PCT).toBe(30); expect(STAGES[0].pct).toBe(30); expect(STAGES.reduce((a, s) => a + s.pct, 0)).toBe(100);
    for (const total of [250_000, 249_999, 1, 733_350]) expect(splitStages(total, STAGES.map((s) => s.pct)).reduce((a, b) => a + b, 0)).toBe(total);
    expect(splitStages(250_000, [30, 30, 25, 15])).toEqual([75_000, 75_000, 62_500, 37_500]);
  });
  it("costs more for a bigger room or better finish", () => {
    for (const r of ROOMS) for (let s = 0; s < SIZES[r].length; s++) for (let l = 0; l < LEVELS.length; l++) {
      const e = estimate(r, s, l); expect(e.low).toBeLessThan(e.mid); expect(e.mid).toBeLessThan(e.high);
      if (l) expect(e.mid).toBeGreaterThan(estimate(r, s, l - 1).mid); if (s) expect(e.mid).toBeGreaterThan(estimate(r, s - 1, l).mid);
      const lines = quoteLines(r, s, l).reduce((a, x) => a + x.price, 0); expect(Math.abs(lines - e.mid) / e.mid).toBeLessThan(0.02);
    }
  });
});

describe("dates in Pakistan time", () => {
  it("uses Multan's date, not UTC", () => { expect(today(new Date("2026-12-31T20:00:00Z"))).toBe("2027-01-01"); });
  it("skips Sundays", () => { const d = workingDays("2027-01-02", 7); expect(d).toHaveLength(7); expect(d.map(weekday)).not.toContain(0); expect(projectDays("2027-01-09", 3)).toEqual(["2027-01-09", "2027-01-11", "2027-01-12"]); });
  it("closes a window when it starts", () => { const at = (h: string) => new Date(`2027-01-04T${h}:00Z`); expect(slotPassed("2027-01-04", 0, at("03:59"))).toBe(false); expect(slotPassed("2027-01-04", 0, at("04:00"))).toBe(true); expect(slotPassed("2027-01-05", 0, at("04:00"))).toBe(false); });
  it("handles month ends", () => { expect(addMonths("2026-11-30", 3)).toBe("2027-02-28"); expect(addDays("2026-12-31", 1)).toBe("2027-01-01"); expect(isDate("2027-02-30")).toBe(false); });
  it("writes dates in both languages", () => { expect(dateText("2027-01-04")).toBe("Monday 4 January"); expect(dateText("2027-01-04", "ur")).toBe("پیر، 4 جنوری"); });
});

describe("phones and WhatsApp", () => {
  it("reads numbers however they are typed", () => { for (const p of ["0300 1234567", "+92 300 1234567", "00923001234567", "923001234567", "3001234567"]) expect(mobile(p)).toBe("923001234567"); for (const p of ["061 4512345", "12345", ""]) expect(mobile(p)).toBeNull(); expect(phoneText("923001234567")).toBe("0300-1234567"); });
  it("writes the message in the customer's language", () => {
    const j = { name: "علی", lang: "ur", date: "2027-01-04", slot: 1 };
    expect(MSG.confirm(j, "Bilal", "https://x/job/1")).toMatch(/السلام علیکم علی/);
    expect(MSG.confirm({ ...j, lang: "en" }, "Bilal", "https://x/job/1")).toContain("Monday 4 January, 11 am–1 pm");
    expect(waLink("0300 1234567", "a b&c")).toBe("https://wa.me/923001234567?text=a%20b%26c");
  });
});

describe("safety steps and payments", () => {
  it("asks for power-off steps on electrical work and a drip check on plumbing", () => {
    const ids = (x: string[]) => checksFor(x.map((id) => ({ id }))).map((c) => c.id);
    expect(ids(["fan_install"])).toEqual(["covers", "off", "dead", "tight", "clean"]); expect(ids(["tap"])).toEqual(["covers", "dry", "clean"]); expect(ids(["motor"])).toContain("off"); expect(ids([])).toContain("dead");
    expect(needsTests([{ id: "db" }])).toBe(true); expect(needsTests([{ id: "tap" }])).toBe(false);
  });
  it("judges test readings", () => { expect(testResult({ insulation: 200, earth: 3 }).ok).toBe(true); expect(testResult({ insulation: 200, earth: 9 }).ok).toBe(false); expect(testResult({ insulation: 200, earth: 3, trip: 450 }).ok).toBe(false); expect(testResult({}).ok).toBe(false); });
  it("only offers accounts that are set up", () => { expect(payAccounts(cleanBusiness({}))).toEqual([]); expect(payAccounts(cleanBusiness({ easypaisa: "0345-1112223" })).map((a) => a.id)).toEqual(["easypaisa"]); });
  it("names only the ways to pay that are set up", () => {
    expect(payWords(cleanBusiness({}))).toBe("cash");
    expect(payWords(cleanBusiness({ jazzcash: "0300", iban: "PK1" }))).toBe("cash, JazzCash or bank");
    expect(payWords(cleanBusiness({ easypaisa: "0345" }), true)).toBe("نقد یا ایزی پیسہ");
  });
  it("writes rupees both ways", () => { expect(rs(12500)).toBe("Rs 12,500"); expect(rs(12500, "ur")).toBe("12,500 روپے"); expect(makeT("ur")("Yes", "ہاں")).toBe("ہاں"); });
});
