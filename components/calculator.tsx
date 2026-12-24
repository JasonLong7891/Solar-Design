"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BatteryCharging, ClipboardCheck, Cpu, Info, LayoutGrid, Minus, Plus, Receipt, SlidersHorizontal, Sun, Trash2, Zap } from "lucide-react";
import { APPLIANCE_PRESETS, CITIES, encodeDesign, quote, rs, type Appliance, type DesignInput, type SolarRates, type SystemType } from "@/lib/solar";

const TYPES: { id: SystemType; name: string; blurb: string }[] = [
  { id: "hybrid", name: "Hybrid", blurb: "Solar + battery + grid. Keeps running in load shedding." },
  { id: "on-grid", name: "On-grid", blurb: "Cheapest. Net billing, no battery, off in load shedding." },
  { id: "off-grid", name: "Off-grid", blurb: "No grid at all. Bigger battery for nights and cloudy days." },
];

function Stepper({ value, onChange, min = 0, max = 50, step = 1, label }: { value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; label: string }) {
  const set = (v: number) => onChange(Math.min(max, Math.max(min, Math.round(v * 10) / 10)));
  return (
    <div className="inline-flex items-center rounded-lg border border-gray-200 bg-white" role="group" aria-label={label}>
      <button type="button" onClick={() => set(value - step)} className="grid size-8 place-items-center text-gray-500 hover:text-yellow-700" aria-label={`Less ${label}`}><Minus className="size-3.5" /></button>
      <input value={value} onChange={(e) => set(Number(e.target.value) || 0)} inputMode="decimal" className="num w-10 bg-transparent text-center text-sm font-semibold outline-none" aria-label={label} />
      <button type="button" onClick={() => set(value + step)} className="grid size-8 place-items-center text-gray-500 hover:text-yellow-700" aria-label={`More ${label}`}><Plus className="size-3.5" /></button>
    </div>
  );
}

export function Calculator({ initial, rates }: { initial: DesignInput; rates: SolarRates }) {
  const [d, setD] = useState<DesignInput>(initial);
  const [adding, setAdding] = useState("");
  const [units, setUnits] = useState("");
  const [advanced, setAdvanced] = useState(false);
  const q = useMemo(() => quote(d, rates), [d, rates]);
  const s = q.sizing;
  const code = useMemo(() => encodeDesign(d), [d]);

  // Keep the design in the address bar, so refreshing or sharing the page keeps it.
  useEffect(() => {
    const t = setTimeout(() => window.history.replaceState(null, "", `/design?d=${code}`), 300);
    return () => clearTimeout(t);
  }, [code]);

  const patch = (p: Partial<DesignInput>) => setD((x) => ({ ...x, ...p }));
  const setRow = (i: number, p: Partial<Appliance>) => setD((x) => ({ ...x, appliances: x.appliances.map((a, j) => (j === i ? { ...a, ...p } : a)) }));
  const removeRow = (i: number) => setD((x) => ({ ...x, appliances: x.appliances.filter((_, j) => j !== i) }));
  const addRow = (key: string) => {
    if (!key) return;
    const p = key === "custom" ? { key: `custom-${Date.now()}`, name: "My appliance", watts: 100 } : APPLIANCE_PRESETS.find((a) => a.key === key)!;
    setD((x) => ({ ...x, appliances: [...x.appliances, { ...p, qty: 1, dayHours: 4, nightHours: 2, backup: false }] }));
    setAdding("");
  };
  const useBill = () => {
    const n = Number(units);
    if (!(n > 0)) return;
    const watts = Math.round((n * 1000) / 30 / 24);
    patch({ appliances: [{ key: "bill", name: `Average use from bill (${n} units/month)`, watts, qty: 1, dayHours: 11, nightHours: 13, backup: false }] });
  };
  const hasBackup = d.type !== "on-grid";

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="min-w-0 space-y-6">
        {/* Step 1 */}
        <section className="card p-5 md:p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-gray-900"><span className="grid size-7 place-items-center rounded-full bg-yellow-100 text-sm text-yellow-800">1</span>Your home</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-[200px_1fr]">
            <div>
              <label className="label" htmlFor="city">City</label>
              <select id="city" className="input" value={d.city} onChange={(e) => patch({ city: e.target.value })}>
                {CITIES.map((c) => <option key={c.name} value={c.name}>{c.name} ({c.psh} sun hours)</option>)}
              </select>
            </div>
            <div>
              <span className="label">System type</span>
              <div className="grid gap-2 sm:grid-cols-3">
                {TYPES.map((t) => (
                  <button key={t.id} type="button" onClick={() => patch({ type: t.id })} aria-pressed={d.type === t.id}
                    className={`rounded-xl border p-3 text-left transition ${d.type === t.id ? "border-yellow-500 bg-yellow-50 ring-4 ring-yellow-100" : "border-gray-200 hover:border-yellow-300"}`}>
                    <b className="block text-sm text-gray-900">{t.name}</b><span className="mt-0.5 block text-xs leading-snug text-gray-500">{t.blurb}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
          {d.type === "hybrid" && (
            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-gray-50 p-3 text-sm">
              <BatteryCharging className="size-4 text-yellow-600" />
              <span className="text-gray-700">Hours of backup during load shedding</span>
              <Stepper label="backup hours" value={d.backupHours} min={0} max={24} onChange={(v) => patch({ backupHours: v })} />
              <span className="text-xs text-gray-500">for the appliances ticked "Backup" below</span>
            </div>
          )}
          <button type="button" onClick={() => setAdvanced((v) => !v)} className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-yellow-700 hover:text-yellow-800"><SlidersHorizontal className="size-3.5" />{advanced ? "Hide" : "Change"} electricity prices</button>
          {advanced && (
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div><label className="label" htmlFor="grid">Your grid price per unit (Rs, with taxes)</label><input id="grid" className="input" inputMode="decimal" value={d.gridPrice} onChange={(e) => patch({ gridPrice: Number(e.target.value) || 0 })} /></div>
              <div><label className="label" htmlFor="buy">Net billing rate for exported units (Rs)</label><input id="buy" className="input" inputMode="decimal" value={d.buybackPrice} onChange={(e) => patch({ buybackPrice: Number(e.target.value) || 0 })} /></div>
              <p className="text-xs text-gray-500 sm:col-span-2">New connections are paid about Rs 8 to 11 per exported unit under NEPRA's 2026 net billing rules. <Link href="/blog/net-metering-ends-net-billing-2026" className="font-semibold text-yellow-700">What changed?</Link></p>
            </div>
          )}
        </section>

        {/* Step 2 */}
        <section className="card p-5 md:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="flex items-center gap-2 text-lg font-bold text-gray-900"><span className="grid size-7 place-items-center rounded-full bg-yellow-100 text-sm text-yellow-800">2</span>Your appliances</h2>
            <p className="text-xs text-gray-500">Day = 7am to 6pm · watts are typical running watts, change them to match yours</p>
          </div>
          {/* Phones: one card per appliance */}
          <div className="mt-4 space-y-3 md:hidden">
            {d.appliances.map((a, i) => (
              <div key={`m-${a.key}-${i}`} className="rounded-xl border border-gray-100 p-3">
                <div className="flex items-center gap-2">
                  <input value={a.name} onChange={(e) => setRow(i, { name: e.target.value })} className="min-w-0 flex-1 rounded-md bg-transparent px-1 py-1 font-semibold text-gray-900 outline-none focus:bg-white focus:ring-2 focus:ring-yellow-200" aria-label="Appliance name" />
                  <button type="button" onClick={() => removeRow(i)} className="grid size-8 place-items-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600" aria-label={`Remove ${a.name}`}><Trash2 className="size-4" /></button>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2 text-xs text-gray-500">
                  <label className="flex flex-col gap-1">Watts<input value={a.watts} onChange={(e) => setRow(i, { watts: Math.max(0, Number(e.target.value) || 0) })} inputMode="numeric" className="num h-8 w-24 rounded-md border border-gray-200 px-2 text-sm text-gray-900 outline-none focus:border-yellow-500" /></label>
                  <span className="flex flex-col gap-1">How many<Stepper label={`${a.name} quantity`} value={a.qty} max={100} onChange={(v) => setRow(i, { qty: Math.round(v) })} /></span>
                  <span className="flex flex-col gap-1">Day hours<Stepper label={`${a.name} day hours`} value={a.dayHours} max={11} step={0.5} onChange={(v) => setRow(i, { dayHours: v })} /></span>
                  <span className="flex flex-col gap-1">Night hours<Stepper label={`${a.name} night hours`} value={a.nightHours} max={13} step={0.5} onChange={(v) => setRow(i, { nightHours: v })} /></span>
                </div>
                {hasBackup && <label className="mt-2 flex items-center gap-2 text-sm text-gray-700"><input type="checkbox" checked={!!a.backup} onChange={(e) => setRow(i, { backup: e.target.checked })} className="size-4 accent-yellow-600" />Keep running during load shedding</label>}
              </div>
            ))}
          </div>
          <div className="mt-4 hidden overflow-x-auto md:block">
            <table className="w-full min-w-[640px]">
              <thead><tr><th className="th">Appliance</th><th className="th">Watts</th><th className="th">How many</th><th className="th">Day hours</th><th className="th">Night hours</th>{hasBackup && <th className="th" title="Keep running on battery during load shedding">Backup</th>}<th className="th"><span className="sr-only">Remove</span></th></tr></thead>
              <tbody>
                {d.appliances.map((a, i) => (
                  <tr key={`${a.key}-${i}`} className="align-middle">
                    <td className="td"><input value={a.name} onChange={(e) => setRow(i, { name: e.target.value })} className="w-44 rounded-md bg-transparent px-1 py-1 font-medium text-gray-900 outline-none hover:bg-gray-50 focus:bg-white focus:ring-2 focus:ring-yellow-200" aria-label="Appliance name" /></td>
                    <td className="td"><input value={a.watts} onChange={(e) => setRow(i, { watts: Math.max(0, Number(e.target.value) || 0) })} inputMode="numeric" className="num w-20 rounded-md border border-gray-200 px-2 py-1 text-sm outline-none focus:border-yellow-500" aria-label={`${a.name} watts`} /></td>
                    <td className="td"><Stepper label={`${a.name} quantity`} value={a.qty} max={100} onChange={(v) => setRow(i, { qty: Math.round(v) })} /></td>
                    <td className="td"><Stepper label={`${a.name} day hours`} value={a.dayHours} max={11} step={0.5} onChange={(v) => setRow(i, { dayHours: v })} /></td>
                    <td className="td"><Stepper label={`${a.name} night hours`} value={a.nightHours} max={13} step={0.5} onChange={(v) => setRow(i, { nightHours: v })} /></td>
                    {hasBackup && <td className="td text-center"><input type="checkbox" checked={!!a.backup} onChange={(e) => setRow(i, { backup: e.target.checked })} className="size-4 accent-yellow-600" aria-label={`Keep ${a.name} running on battery`} /></td>}
                    <td className="td"><button type="button" onClick={() => removeRow(i)} className="grid size-8 place-items-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600" aria-label={`Remove ${a.name}`}><Trash2 className="size-4" /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <select className="input max-w-xs" value={adding} onChange={(e) => addRow(e.target.value)} aria-label="Add an appliance">
              <option value="">+ Add an appliance…</option>
              {APPLIANCE_PRESETS.map((p) => <option key={p.key} value={p.key}>{p.name} ({p.watts} W)</option>)}
              <option value="custom">Something else (type its watts)</option>
            </select>
            <span className="text-xs text-gray-400">or</span>
            <div className="flex items-center gap-2">
              <input value={units} onChange={(e) => setUnits(e.target.value)} inputMode="numeric" placeholder="Units on your bill" className="input w-40" aria-label="Monthly units from your electricity bill" />
              <button type="button" onClick={useBill} className="btn-ghost whitespace-nowrap px-3 py-2"><Receipt className="size-4" />Use my bill</button>
            </div>
          </div>
        </section>
      </div>

      {/* Results */}
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="card overflow-hidden">
          <div className="bg-gradient-to-br from-yellow-400 via-amber-500 to-orange-500 p-5 text-white">
            <p className="text-xs font-semibold uppercase tracking-wide text-white/80">Your recommended system</p>
            <p className="mt-1 text-5xl font-extrabold tracking-tight num">{s.pvKw}<span className="ml-1 text-2xl font-bold">kW</span></p>
            <p className="mt-1 text-sm text-white/90">{TYPES.find((t) => t.id === d.type)?.name} system for {d.city}</p>
          </div>
          <dl className="grid grid-cols-2 gap-px bg-gray-100 text-sm">
            {([
              [Sun, "Panels", `${s.panels} x ${s.panelW} W`],
              [Cpu, "Inverter", `${s.inverterKw} kW ${d.type}`],
              [BatteryCharging, "Battery", s.batteryKwh ? `${s.batteryKwh} kWh lithium` : "None"],
              [LayoutGrid, "Roof space", `about ${s.roofSqft} sq ft`],
              [Zap, "You use", `${s.dailyKwh} units/day`],
              [Sun, "It makes", `${s.monthlyGeneration} units/month`],
            ] as const).map(([Icon, k, v]) => (
              <div key={k} className="bg-white p-3"><dt className="flex items-center gap-1.5 text-xs text-gray-500"><Icon className="size-3.5 text-yellow-600" />{k}</dt><dd className="mt-0.5 font-semibold text-gray-900 num">{v}</dd></div>
            ))}
          </dl>
          <div className="space-y-2 border-t border-gray-100 p-5 text-sm">
            <div className="flex justify-between"><span className="text-gray-500">Equipment</span><b className="num">{rs(q.equipment)}</b></div>
            <div className="flex justify-between"><span className="text-gray-500">Installation and paperwork</span><b className="num">{rs(q.installation)}</b></div>
            <div className="flex items-baseline justify-between border-t border-dashed border-gray-200 pt-2"><span className="font-semibold text-gray-900">Estimated total</span><b className="text-xl text-gray-900 num">{rs(q.total)}</b></div>
            <div className="flex justify-between text-green-700"><span>Saves about</span><b className="num">{rs(s.monthlySaving)} a month</b></div>
            {q.paybackYears !== null && <div className="flex justify-between text-gray-600"><span>Pays for itself in</span><b className="num">about {q.paybackYears} years</b></div>}
          </div>
          {s.notes.length > 0 && (
            <ul className="space-y-1.5 border-t border-gray-100 bg-amber-50/60 p-4 text-xs text-amber-800">
              {s.notes.map((n) => <li key={n} className="flex gap-1.5"><Info className="mt-0.5 size-3.5 shrink-0" />{n}</li>)}
            </ul>
          )}
          <div className="grid gap-2 border-t border-gray-100 p-5">
            <Link href={`/quote?d=${code}`} className="btn-primary w-full">See the full quote<ArrowRight className="size-4" /></Link>
            <Link href={`/survey?d=${code}`} className="btn-ghost w-full"><ClipboardCheck className="size-4" />Book a free site survey</Link>
          </div>
        </div>
        {/* Phones: the size and price stay on screen while editing */}
        <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-gray-200 bg-white/95 px-4 py-3 shadow-[0_-8px_24px_rgba(0,0,0,.06)] backdrop-blur lg:hidden print:hidden">
          <div className="min-w-0 flex-1 leading-tight"><b className="text-lg text-gray-900 num">{s.pvKw} kW</b> <span className="text-xs text-gray-500">{d.type}</span><p className="text-sm font-semibold text-gray-700 num">{rs(q.total)}</p></div>
          <Link href={`/quote?d=${code}`} className="btn-primary px-4 py-2.5">Full quote<ArrowRight className="size-4" /></Link>
        </div>
        <p className="mt-3 px-1 text-xs text-gray-500">Peak load {(s.runningW / 1000).toFixed(1)} kW, start-up surge {(s.surgeW / 1000).toFixed(1)} kW. Estimates until our engineer checks your roof and wiring.</p>
      </aside>
    </div>
  );
}
