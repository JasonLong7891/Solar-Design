"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, BatteryCharging, CalendarClock, CheckCircle2, ClipboardCheck, Cpu, Image as ImageIcon, Info, LayoutGrid, LocateFixed, Minus, Network, Plus, Receipt, SlidersHorizontal, Sun, Trash2, XCircle, Zap } from "lucide-react";
import { APPLIANCE_PRESETS, CITIES, DEFAULT_DESIGN, DEFAULT_SITE, LIMITS, encodeDesign, inverterText, missingLoad, nearestCity, parseLocation, quote, rs, type Appliance, type DesignInput, type SiteInput, type SolarRates, type SystemType } from "@/lib/solar";
import { checkSite, type CheckStatus } from "@/lib/site-check";
import { SystemPicture } from "./system-picture";
import { WiringDiagram } from "./wiring-diagram";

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

const STATUS_ICON: Record<CheckStatus, typeof CheckCircle2> = { ok: CheckCircle2, warn: AlertTriangle, bad: XCircle };
const STATUS_TONE: Record<CheckStatus, string> = { ok: "text-green-600", warn: "text-amber-600", bad: "text-red-600" };
const ROOFS: [SiteInput["roof"], string][] = [["flat", "Flat concrete (RCC)"], ["sloped", "Sloped or tiled"], ["tin", "Tin or metal sheet"], ["ground", "Open ground"], ["unknown", "Not sure"]];

export function Calculator({ initial, rates }: { initial: DesignInput; rates: SolarRates }) {
  const [d, setD] = useState<DesignInput>({ ...initial, site: initial.site ?? DEFAULT_SITE });
  const [view, setView] = useState<"picture" | "wiring">("picture");
  const [where, setWhere] = useState("");
  const [locMsg, setLocMsg] = useState("");
  const [dims, setDims] = useState({ l: "", w: "" });
  const [adding, setAdding] = useState("");
  const [units, setUnits] = useState("");
  const [billError, setBillError] = useState("");
  const [advanced, setAdvanced] = useState(false);
  const q = useMemo(() => quote(d, rates), [d, rates]);
  const s = q.sizing;
  const site = d.site ?? DEFAULT_SITE;
  const check = useMemo(() => checkSite(d, s), [d, s]);
  const code = useMemo(() => encodeDesign(d), [d]);
  const missing = missingLoad(d);
  const typicalHome = () => patch({ appliances: DEFAULT_DESIGN.appliances.map((a) => ({ ...a })) });
  const toBill = () => { const el = document.getElementById("bill-units"); el?.scrollIntoView({ behavior: "smooth", block: "center" }); el?.focus({ preventScroll: true }); };

  // Keep the design in the address bar, so refreshing or sharing the page keeps it.
  useEffect(() => {
    const t = setTimeout(() => window.history.replaceState(null, "", `/design?d=${code}`), 300);
    return () => clearTimeout(t);
  }, [code]);

  const patch = (p: Partial<DesignInput>) => setD((x) => ({ ...x, ...p }));
  const setSite = (p: Partial<SiteInput>) => setD((x) => ({ ...x, site: { ...(x.site ?? DEFAULT_SITE), ...p } }));
  const pin = (lat: number, lng: number) => {
    const { city, km } = nearestCity(lat, lng);
    setD((x) => ({ ...x, city: city.name, site: { ...(x.site ?? DEFAULT_SITE), lat: Math.round(lat * 1e5) / 1e5, lng: Math.round(lng * 1e5) / 1e5 } }));
    setLocMsg(`Pinned ${km} km from ${city.name}. City set to ${city.name}.`);
  };
  const useGps = () => {
    if (!navigator.geolocation) return setLocMsg("This browser can't share its location. Paste a Google Maps link instead.");
    setLocMsg("Finding you…");
    navigator.geolocation.getCurrentPosition((p) => pin(p.coords.latitude, p.coords.longitude), () => setLocMsg("Location wasn't shared. Paste a Google Maps link or pick your city."), { timeout: 10000 });
  };
  const useLink = (text: string) => {
    setWhere(text);
    const ll = parseLocation(text);
    if (ll) pin(ll.lat, ll.lng);
  };
  const setDim = (k: "l" | "w", v: string) => {
    const next = { ...dims, [k]: v };
    setDims(next);
    const l = Number(next.l), w = Number(next.w);
    if (l > 0 && w > 0) setSite({ roofSqft: Math.round(l * w) });
  };
  const setRow = (i: number, p: Partial<Appliance>) => setD((x) => ({ ...x, appliances: x.appliances.map((a, j) => (j === i ? { ...a, ...p } : a)) }));
  const removeRow = (i: number) => setD((x) => ({ ...x, appliances: x.appliances.filter((_, j) => j !== i) }));
  const addRow = (key: string) => {
    if (!key) return;
    const p = key === "custom" ? { key: `custom-${Date.now()}`, name: "My appliance", watts: 100 } : APPLIANCE_PRESETS.find((a) => a.key === key)!;
    setD((x) => (x.appliances.length >= LIMITS.appliances ? x : { ...x, appliances: [...x.appliances, { ...p, qty: 1, dayHours: 4, nightHours: 2, backup: false }] }));
    setAdding("");
  };
  const useBill = () => {
    const n = Number(units.replace(/,/g, ""));
    if (!units.trim() || !(n > 0)) { setBillError("Type the units from your electricity bill first, for example 450."); return; }
    if (n > 20000) { setBillError("That's more than a home uses. For a factory or business, see our industrial solutions."); return; }
    setBillError("");
    const watts = Math.round((n * 1000) / 30 / 24);
    patch({ appliances: [{ key: "bill", name: `Average use from bill (${n} units/month)`, watts, qty: 1, dayHours: 11, nightHours: 13, backup: false }] });
  };
  // Only a hybrid system picks which appliances stay on: on-grid has no battery, off-grid runs everything from it.
  const hasBackup = d.type === "hybrid";

  return (
    <>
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
          {d.type === "off-grid" && <p className="mt-4 rounded-xl bg-gray-50 p-3 text-sm text-gray-700"><BatteryCharging className="mr-1.5 inline size-4 text-yellow-600" />Off-grid: everything runs from the panels and the battery, day and night. The battery is sized for your night use.</p>}
          {d.type === "on-grid" && <p className="mt-4 rounded-xl bg-gray-50 p-3 text-sm text-gray-700"><Info className="mr-1.5 inline size-4 text-gray-400" />On-grid has no battery, so it switches off during load shedding.</p>}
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
              <div><label className="label" htmlFor="grid">Your grid price per unit (Rs, with taxes)</label><input id="grid" className="input" inputMode="decimal" value={d.gridPrice} onChange={(e) => patch({ gridPrice: Math.min(LIMITS.gridPrice, Math.max(0, Number(e.target.value) || 0)) })} /></div>
              {d.type !== "off-grid" && <div><label className="label" htmlFor="buy">Net billing rate for exported units (Rs)</label><input id="buy" className="input" inputMode="decimal" value={d.buybackPrice} onChange={(e) => patch({ buybackPrice: Math.min(LIMITS.buybackPrice, Math.max(0, Number(e.target.value) || 0)) })} /></div>}
              {d.type !== "off-grid" && <p className="text-xs text-gray-500 sm:col-span-2">New connections are paid about Rs 8 to 11 per exported unit under NEPRA's 2026 net billing rules. <Link href="/blog/net-metering-ends-net-billing-2026" className="font-semibold text-yellow-700">What changed?</Link></p>}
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
          {d.appliances.length === 0 && (
            <div className="mt-4 rounded-xl border border-dashed border-gray-300 p-5 text-center text-sm text-gray-600">
              No appliances yet. Add them one by one below, enter the units from your bill, or <button type="button" onClick={typicalHome} className="font-semibold text-yellow-700 underline">start with a typical home</button>.
            </div>
          )}
          <div className="mt-4 space-y-3 md:hidden">
            {d.appliances.map((a, i) => (
              <div key={`m-${a.key}-${i}`} className="rounded-xl border border-gray-100 p-3">
                <div className="flex items-center gap-2">
                  <input value={a.name} onChange={(e) => setRow(i, { name: e.target.value })} className="min-w-0 flex-1 rounded-md bg-transparent px-1 py-1 font-semibold text-gray-900 outline-none focus:bg-white focus:ring-2 focus:ring-yellow-200" aria-label="Appliance name" />
                  <button type="button" onClick={() => removeRow(i)} className="grid size-8 place-items-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600" aria-label={`Remove ${a.name}`}><Trash2 className="size-4" /></button>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2 text-xs text-gray-500">
                  <label className="flex flex-col gap-1">Watts<input value={a.watts} onChange={(e) => setRow(i, { watts: Math.min(LIMITS.watts, Math.max(0, Number(e.target.value) || 0)) })} inputMode="numeric" className="num h-8 w-24 rounded-md border border-gray-200 px-2 text-sm text-gray-900 outline-none focus:border-yellow-500" /></label>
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
                    <td className="td"><input value={a.watts} onChange={(e) => setRow(i, { watts: Math.min(LIMITS.watts, Math.max(0, Number(e.target.value) || 0)) })} inputMode="numeric" className="num w-20 rounded-md border border-gray-200 px-2 py-1 text-sm outline-none focus:border-yellow-500" aria-label={`${a.name} watts`} /></td>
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
              <input id="bill-units" value={units} onChange={(e) => { setUnits(e.target.value); setBillError(""); }} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); useBill(); } }} inputMode="numeric" placeholder="Units on your bill" className="input w-40" aria-label="Monthly units from your electricity bill" aria-invalid={!!billError} aria-describedby={billError ? "bill-error" : undefined} />
              <button type="button" onClick={useBill} className="btn-ghost whitespace-nowrap px-3 py-2"><Receipt className="size-4" />Use my bill</button>
            </div>
          </div>
          {billError && <p id="bill-error" role="alert" className="mt-2 text-sm text-red-700">{billError}{billError.includes("industrial") && <> <Link href="/industrial" className="font-semibold underline">Industrial solutions</Link></>}</p>}
        </section>
        {/* Step 3 */}
        <section id="site" className="card scroll-mt-24 p-5 md:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="flex items-center gap-2 text-lg font-bold text-gray-900"><span className="grid size-7 place-items-center rounded-full bg-yellow-100 text-sm text-yellow-800">3</span>Your roof and location</h2>
            <p className="text-xs text-gray-500">We check whether the system fits and what the installation needs</p>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label" htmlFor="area">Area or address</label>
              <div className="flex flex-wrap gap-2">
                <input id="area" value={site.area} onChange={(e) => setSite({ area: e.target.value.slice(0, 120) })} placeholder="e.g. DHA Phase 5, Lahore" className="input min-w-0 flex-1" />
                <button type="button" onClick={useGps} className="btn-ghost whitespace-nowrap px-3 py-2"><LocateFixed className="size-4" />Use my location</button>
              </div>
              <input value={where} onChange={(e) => useLink(e.target.value)} placeholder="or paste a Google Maps link, or coordinates like 31.52, 74.35" className="input mt-2" aria-label="Google Maps link or coordinates" />
              {(locMsg || site.lat !== undefined) && <p className="mt-1 text-xs text-gray-500">{locMsg || `Pinned at ${site.lat}, ${site.lng}`}</p>}
            </div>
            <div><label className="label" htmlFor="roof">Where the panels go</label>
              <select id="roof" className="input" value={site.roof} onChange={(e) => setSite({ roof: e.target.value as SiteInput["roof"] })}>{ROOFS.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></div>
            <div>
              <span className="label">Roof size (feet), if you know it</span>
              <div className="flex items-center gap-2">
                <input value={dims.l} onChange={(e) => setDim("l", e.target.value)} inputMode="decimal" placeholder="length" className="input w-24" aria-label="Roof length in feet" />
                <span className="text-gray-400">x</span>
                <input value={dims.w} onChange={(e) => setDim("w", e.target.value)} inputMode="decimal" placeholder="width" className="input w-24" aria-label="Roof width in feet" />
                <span className="text-xs text-gray-500">= </span>
                <input value={site.roofSqft || ""} onChange={(e) => setSite({ roofSqft: Math.max(0, Math.round(Number(e.target.value) || 0)) })} inputMode="numeric" placeholder="sq ft" className="input w-28" aria-label="Roof size in square feet" />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3"><span className="label mb-0">Storeys</span><Stepper label="storeys" value={site.floors} min={1} max={30} onChange={(v) => setSite({ floors: Math.round(v) })} /></div>
            <div>
              <span className="label">Shade on the roof</span>
              <div className="flex gap-2">{(["none", "some", "heavy"] as const).map((v) => (
                <button key={v} type="button" onClick={() => setSite({ shade: v })} aria-pressed={site.shade === v} className={`rounded-lg border px-3 py-1.5 text-sm capitalize ${site.shade === v ? "border-yellow-500 bg-yellow-50 font-semibold text-yellow-800" : "border-gray-200 text-gray-600 hover:border-yellow-300"}`}>{v === "none" ? "None" : v === "some" ? "Some" : "A lot"}</button>
              ))}</div>
            </div>
            <div className="space-y-2 text-sm text-gray-700 sm:col-span-2">
              {([["roofInUse", "We use the roof: water tanks, drying clothes, sitting or parking"], ["floodRisk", "The area floods or gets water-logged in the monsoon"], ["roofOld", "The roof is old, cracked or leaks"]] as const).map(([k, t]) => (
                <label key={k} className="flex items-start gap-2"><input type="checkbox" checked={site[k]} onChange={(e) => setSite({ [k]: e.target.checked })} className="mt-0.5 size-4 accent-yellow-600" />{t}</label>
              ))}
            </div>
            {site.roof === "flat" || site.roof === "unknown" ? (
              <div><label className="label" htmlFor="raised">Raised (elevated) structure</label>
                <select id="raised" className="input" value={site.raised} onChange={(e) => setSite({ raised: e.target.value as SiteInput["raised"] })}>
                  <option value="auto">Decide for me</option><option value="yes">Yes, raise the panels</option><option value="no">No, standard frames</option>
                </select></div>
            ) : <div />}
            {d.type !== "off-grid" && (
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label" htmlFor="phase">Meter type</label>
                  <select id="phase" className="input" value={site.phase} onChange={(e) => setSite({ phase: e.target.value as SiteInput["phase"] })}><option value="unknown">Not sure</option><option value="single">Single phase</option><option value="three">Three phase</option></select></div>
                <div><label className="label" htmlFor="sanctioned">Sanctioned load (kW)</label>
                  <input id="sanctioned" value={site.sanctionedKw || ""} onChange={(e) => setSite({ sanctionedKw: Math.max(0, Number(e.target.value) || 0) })} inputMode="decimal" placeholder="on your bill" className="input" /></div>
              </div>
            )}
          </div>
          {missing ? (
            <p className="mt-5 rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-600"><Info className="mr-1.5 inline size-4 text-gray-400" />The roof check needs a system size. {missing}</p>
          ) : (
          <div className={`mt-5 rounded-xl border p-4 ${check.verdict === "yes" ? "border-green-200 bg-green-50/60" : check.verdict === "changes" ? "border-amber-200 bg-amber-50/60" : "border-red-200 bg-red-50/60"}`}>
            <p className={`flex items-center gap-2 font-bold ${check.verdict === "yes" ? "text-green-800" : check.verdict === "changes" ? "text-amber-800" : "text-red-800"}`}>
              {check.verdict === "yes" ? <CheckCircle2 className="size-5" /> : check.verdict === "changes" ? <AlertTriangle className="size-5" /> : <XCircle className="size-5" />}{check.headline}
            </p>
            <ul className="mt-3 space-y-2">
              {check.items.map((it) => { const Icon = STATUS_ICON[it.status]; return (
                <li key={it.title} className="flex gap-2 text-sm"><Icon className={`mt-0.5 size-4 shrink-0 ${STATUS_TONE[it.status]}`} /><span><b className="text-gray-900">{it.title}.</b> <span className="text-gray-700">{it.detail}</span></span></li>
              ); })}
            </ul>
            {check.maxPanels !== null && check.maxPanels < s.panels && check.maxPanels > 0 && (
              <p className="mt-3 text-xs text-gray-600">Tip: remove a few appliance hours, choose a raised structure, or plan for {check.maxPanels} panels.</p>
            )}
          </div>
          )}
        </section>
      </div>

      {/* Results */}
      <aside className="lg:sticky lg:top-24 lg:self-start">
        {missing ? (
          <div className="card overflow-hidden">
            <div className="bg-gradient-to-br from-gray-200 to-gray-300 p-5 text-gray-700">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Your recommended system</p>
              <p className="mt-1 text-5xl font-extrabold tracking-tight text-gray-400">- <span className="text-2xl font-bold">kW</span></p>
            </div>
            <div className="space-y-3 p-5 text-sm text-gray-600">
              <p>{missing}</p>
              <div className="grid gap-2">
                <button type="button" onClick={typicalHome} className="btn-primary w-full">Start with a typical home</button>
                <button type="button" onClick={toBill} className="btn-ghost w-full"><Receipt className="size-4" />Enter the units from my bill</button>
              </div>
              <p className="text-xs text-gray-500">A typical home: fans, lights, a fridge, a TV, an AC, a water motor and an iron. Change it to match yours.</p>
            </div>
          </div>
        ) : (<>
        <div className="card overflow-hidden">
          <div className="bg-gradient-to-br from-yellow-400 via-amber-500 to-orange-500 p-5 text-white">
            <p className="text-xs font-semibold uppercase tracking-wide text-white/80">Your recommended system</p>
            <p className="mt-1 text-5xl font-extrabold tracking-tight num">{s.pvKw}<span className="ml-1 text-2xl font-bold">kW</span></p>
            <p className="mt-1 text-sm text-white/90">{TYPES.find((t) => t.id === d.type)?.name} system for {d.city}</p>
          </div>
          <dl className="grid grid-cols-2 gap-px bg-gray-100 text-sm">
            {([
              [Sun, "Panels", `${s.panels} x ${s.panelW} W`],
              [Cpu, "Inverter", `${inverterText(s)} ${d.type}`],
              [BatteryCharging, "Battery", s.batteryKwh ? `${s.batteryKwh} kWh lithium${s.batteryKwh !== s.batteryNeedKwh ? ` (needs ${s.batteryNeedKwh})` : ""}` : "None"],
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
          {q.plan ? (
            <div className="border-t border-gray-100 bg-yellow-50/70 p-5 text-sm">
              <p className="flex items-center gap-1.5 font-bold text-gray-900"><CalendarClock className="size-4 text-yellow-700" />Or pay monthly, over 1 year</p>
              <div className="mt-2 flex justify-between"><span className="text-gray-600">Down payment ({q.plan.downPct}%)</span><b className="num">{rs(q.plan.down)}</b></div>
              <div className="flex justify-between"><span className="text-gray-600">Then 12 payments of</span><b className="text-lg text-gray-900 num">{rs(q.plan.monthly)}</b></div>
              <p className="mt-1 text-xs text-gray-500">{q.plan.ratePct}% a year service charge ({rs(q.plan.serviceCharge)}). Total {rs(q.plan.totalPayable)}.</p>
            </div>
          ) : (
            <p className="border-t border-gray-100 px-5 py-3 text-xs text-gray-500"><CalendarClock className="mr-1 inline size-3.5" />Monthly payments over 1 year are available for systems of {rates.installmentMinKw} kW and above.</p>
          )}
          <a href="#site" className={`flex items-center gap-2 border-t border-gray-100 px-5 py-3 text-sm font-semibold ${check.verdict === "yes" ? "text-green-700" : check.verdict === "changes" ? "text-amber-700" : "text-red-700"}`}>
            {check.verdict === "yes" ? <CheckCircle2 className="size-4" /> : check.verdict === "changes" ? <AlertTriangle className="size-4" /> : <XCircle className="size-4" />}Roof check: {check.verdict === "yes" ? "fits" : check.verdict === "changes" ? "fits, with changes" : "doesn't fit as designed"}
          </a>
          {q.notes.length > 0 && (
            <ul className="space-y-1.5 border-t border-gray-100 bg-amber-50/60 p-4 text-xs text-amber-800">
              {q.notes.map((n) => <li key={n} className="flex gap-1.5"><Info className="mt-0.5 size-3.5 shrink-0" />{n}</li>)}
            </ul>
          )}
          <div className="grid gap-2 border-t border-gray-100 p-5">
            <Link href={`/quote?d=${code}`} className="btn-primary w-full">See the full quote<ArrowRight className="size-4" /></Link>
            <Link href={`/survey?d=${code}`} className="btn-ghost w-full"><ClipboardCheck className="size-4" />Book a free site survey</Link>
          </div>
        </div>
        <p className="mt-3 px-1 text-xs text-gray-500">Peak load {(s.runningW / 1000).toFixed(1)} kW, start-up surge {(s.surgeW / 1000).toFixed(1)} kW. Estimates until our engineer checks your roof and wiring.</p>
        </>)}
        {/* Phones: the size and price stay on screen while editing */}
        <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-gray-200 bg-white/95 px-4 py-3 shadow-[0_-8px_24px_rgba(0,0,0,.06)] backdrop-blur lg:hidden print:hidden">
          {missing ? (<>
            <p className="min-w-0 flex-1 text-sm text-gray-600">Add appliances or your bill units to see your system.</p>
            <button type="button" onClick={typicalHome} className="btn-primary px-4 py-2.5">Typical home</button>
          </>) : (<>
            <div className="min-w-0 flex-1 leading-tight"><b className="text-lg text-gray-900 num">{s.pvKw} kW</b> <span className="text-xs text-gray-500">{d.type}</span><p className="text-sm font-semibold text-gray-700 num">{rs(q.total)}</p></div>
            <Link href={`/quote?d=${code}`} className="btn-primary px-4 py-2.5">Full quote<ArrowRight className="size-4" /></Link>
          </>)}
        </div>
      </aside>
    </div>
    <section className="card mt-6 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-3">
        <h2 className="font-bold text-gray-900">Your system</h2>
        <div className="flex rounded-lg bg-gray-100 p-1 text-sm font-medium">
          <button type="button" onClick={() => setView("picture")} aria-pressed={view === "picture"} className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 ${view === "picture" ? "bg-white text-gray-900 shadow-sm" : "text-gray-600"}`}><ImageIcon className="size-4" />Picture</button>
          <button type="button" onClick={() => setView("wiring")} aria-pressed={view === "wiring"} className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 ${view === "wiring" ? "bg-white text-gray-900 shadow-sm" : "text-gray-600"}`}><Network className="size-4" />How it's connected</button>
        </div>
      </div>
      <div className="p-3 md:p-5">{missing ? <p className="rounded-xl border border-dashed border-gray-300 p-10 text-center text-sm text-gray-500">Your system picture appears here once you add appliances.</p> : view === "picture" ? <SystemPicture design={d} sizing={s} mount={q.mount} /> : <WiringDiagram design={d} sizing={s} />}</div>
      <p className="border-t border-gray-100 px-5 py-3 text-xs text-gray-500">The picture redraws as you change your appliances, system type and roof. A green battery tag marks appliances that keep running during load shedding.<span className="sm:hidden"> Swipe sideways to see all of it.</span></p>
    </section>
    </>
  );
}
