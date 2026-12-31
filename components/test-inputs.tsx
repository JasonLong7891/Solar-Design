"use client";
import { useState } from "react";
import type { Tests } from "@/lib/schema";
import { LIMITS, testResult } from "@/lib/checks";
import { useT } from "./lang-provider";

/** Test readings, marked pass or fail as they are typed. */
export function TestInputs({ start }: { start: Tests }) {
  const t = useT();
  const s = (n?: number) => (n == null ? "" : String(n));
  const [v, setV] = useState({ insulation: s(start.insulation), earth: s(start.earth), trip: s(start.trip) });
  const n = (x: string) => (x.trim() && Number.isFinite(Number(x)) ? Number(x) : undefined);
  const r = testResult({ insulation: n(v.insulation), earth: n(v.earth), trip: n(v.trip) });
  const rows = [
    ["insulation", t("Insulation, MΩ", "انسولیشن، MΩ"), t(`${LIMITS.insulation} or more`, `${LIMITS.insulation} یا زیادہ`)],
    ["earth", t("Earthing, Ω", "ارتھنگ، Ω"), t(`${LIMITS.earth} or less`, `${LIMITS.earth} یا کم`)],
    ["trip", t("Safety breaker trip, ms (if fitted)", "سیفٹی بریکر ٹرپ، ms (اگر لگا ہو)"), t(`${LIMITS.trip} or less`, `${LIMITS.trip} یا کم`)],
  ] as const;
  const failed = Object.values(r).includes(false) && (r.insulation === false || r.earth === false || r.trip === false);
  return (
    <div className="space-y-3">
      {rows.map(([k, label, limit]) => <div key={k} className="flex items-center gap-3"><div className="flex-1"><label htmlFor={k} className="block font-semibold">{label}</label><span className="text-sm text-gray-500">{limit}</span></div><input id={k} name={k} value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} inputMode="decimal" className="input w-24 text-center text-lg font-bold" dir="ltr" /><span className={`w-16 justify-center ${r[k] === null ? "pill-neutral" : r[k] ? "pill-ok" : "pill-bad"}`}>{r[k] === null ? t("To do", "باقی") : r[k] ? t("Pass", "ٹھیک") : t("Fail", "فیل")}</span></div>)}
      <div><label htmlFor="testNote" className="label">{failed ? t("Why, and what did you tell the customer?", "وجہ کیا ہے، اور آپ نے گاہک کو کیا بتایا؟") : t("Note (needed if a reading fails or can't be taken)", "نوٹ (ریڈنگ فیل ہو یا نہ لی جا سکے تو ضروری)")}</label><input id="testNote" name="testNote" defaultValue={start.note} className="input" dir="auto" /></div>
    </div>
  );
}
