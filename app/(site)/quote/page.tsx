import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AlertTriangle, ArrowLeft, BatteryCharging, Cable, CalendarClock, CheckCircle2, ClipboardCheck, Cpu, FileCheck2, HardHat, LayoutGrid, Landmark, Sun, Truck, Wrench, XCircle, type LucideIcon } from "lucide-react";
import type { QuoteLine } from "@/lib/solar";
import { decodeDesign, inverterText, missingLoad, quote, rs } from "@/lib/solar";
import { getRates } from "@/lib/data";
import { PrintButton } from "@/components/print-button";
import { SystemPicture } from "@/components/system-picture";
import { WiringDiagram } from "@/components/wiring-diagram";
import { checkSite } from "@/lib/site-check";
import { SurveyForm } from "@/components/survey-form";

export const metadata: Metadata = { title: "Your solar quote" };
export const dynamic = "force-dynamic";

const LINE_ICON: Record<QuoteLine["kind"], LucideIcon> = { panels: Sun, inverter: Cpu, battery: BatteryCharging, structure: Wrench, cables: Cable, labour: HardHat, transport: Truck, "net-billing": FileCheck2, nepra: Landmark };

const TYPE_NAME = { "on-grid": "On-grid (net billing)", hybrid: "Hybrid with battery", "off-grid": "Off-grid" } as const;

export default async function QuotePage({ searchParams }: { searchParams: Promise<{ d?: string }> }) {
  const { d } = await searchParams;
  const design = decodeDesign(d);
  if (!design || !d) redirect("/design");
  const missing = missingLoad(design);
  if (missing) return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center md:px-6">
      <span className="icon-chip mx-auto size-12"><Sun className="size-6" /></span>
      <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-gray-900">Nothing to quote yet</h1>
      <p className="mt-2 text-gray-600">{missing}</p>
      <Link href={`/design?d=${d}`} className="btn-primary mt-6"><ArrowLeft className="size-4" />Back to my design</Link>
    </div>
  );
  const rates = await getRates();
  const q = quote(design, rates);
  const s = q.sizing;
  const check = checkSite(design, s);
  const ICON = { ok: CheckCircle2, warn: AlertTriangle, bad: XCircle };
  const TONE = { ok: "text-green-600", warn: "text-amber-600", bad: "text-red-600" };
  const today = new Date().toLocaleDateString("en-PK", { day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href={`/design?d=${d}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-yellow-700 hover:text-yellow-800"><ArrowLeft className="size-4" />Change my appliances</Link>
        <PrintButton />
      </div>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Solar quote · {today}</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl"><span className="text-gradient">{s.pvKw} kW</span> {TYPE_NAME[design.type].toLowerCase()} system</h1>
          <p className="mt-1 text-gray-600">For a home in {design.city} using about {s.dailyKwh} units a day ({s.monthlyUnits} a month).</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-500">Estimated total, installed</p>
          <p className="text-3xl font-extrabold text-gray-900 num">{rs(q.total)}</p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {([
          [Sun, "Panels", `${s.panels} x ${s.panelW} W`, `${s.monthlyGeneration} units a month`],
          [Cpu, "Inverter", inverterText(s), design.type],
          [BatteryCharging, "Battery", s.batteryKwh ? `${s.batteryKwh} kWh` : "None", s.batteryKwh ? (design.type === "off-grid" ? "sized for your night use" : `${design.backupHours} h backup for ticked appliances`) : design.type === "on-grid" ? "add one with a hybrid system" : "none needed"],
          [LayoutGrid, "Roof space", `${s.roofSqft} sq ft`, "shade-free, facing south is best"],
        ] as const).map(([Icon, k, v, n]) => (
          <div key={k} className="card p-4"><p className="flex items-center gap-1.5 text-xs text-gray-500"><Icon className="size-3.5 text-yellow-600" />{k}</p><p className="mt-1 text-lg font-bold text-gray-900 num">{v}</p><p className="text-xs text-gray-500">{n}</p></div>
        ))}
      </div>

      <section className="card mt-6 overflow-hidden break-inside-avoid">
        <h2 className="border-b border-gray-100 px-5 py-3 font-bold text-gray-900">Your system</h2>
        <div className="p-3 md:p-5"><SystemPicture design={design} sizing={s} mount={q.mount} /></div>
      </section>

      <div className="card mt-6 overflow-x-auto">
        <table className="w-full min-w-[640px]">
          <thead><tr><th className="th">Item</th><th className="th text-right">Qty</th><th className="th text-right">Unit price</th><th className="th text-right">Total</th></tr></thead>
          <tbody>
            {q.lines.map((l, i) => (
              <tr key={i} className={l.kind === "structure" ? "border-t-2 border-gray-100" : ""}>
                <td className="td whitespace-normal">
                  <div className="flex items-center gap-3">
                    {(() => { const Icon = LINE_ICON[l.kind]; return <span className="icon-chip size-12 rounded-lg"><Icon className="size-5" /></span>; })()}
                    <div className="min-w-0">
                      <b className="font-semibold text-gray-900">{l.label}</b>
                      {l.detail && <p className="text-xs text-gray-500">{l.detail}</p>}
                    </div>
                  </div>
                </td>
                <td className="td text-right num">{Number.isInteger(l.qty) ? l.qty : `${l.qty} kW`}</td>
                <td className="td text-right num">{rs(l.unitPrice)}</td>
                <td className="td text-right font-semibold num">{rs(l.total)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="text-sm">
            <tr><td className="px-3 pt-4 text-gray-500" colSpan={3}>Equipment</td><td className="px-3 pt-4 text-right font-semibold num">{rs(q.equipment)}</td></tr>
            <tr><td className="px-3 py-1 text-gray-500" colSpan={3}>Installation and paperwork</td><td className="px-3 py-1 text-right font-semibold num">{rs(q.installation)}</td></tr>
            <tr><td className="px-3 pb-4 pt-2 text-base font-bold text-gray-900" colSpan={3}>Estimated total</td><td className="px-3 pb-4 pt-2 text-right text-xl font-extrabold num">{rs(q.total)}</td></tr>
          </tfoot>
        </table>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="card p-4"><p className="text-xs text-gray-500">Saves about</p><p className="text-xl font-bold text-green-700 num">{rs(s.monthlySaving)} a month</p><p className="text-xs text-gray-500">{s.selfUsedUnits} units used at home x Rs {design.gridPrice}{s.exportedUnits ? ` + ${s.exportedUnits} exported x Rs ${design.buybackPrice}` : ""}</p></div>
        <div className="card p-4"><p className="text-xs text-gray-500">Pays for itself in</p><p className="text-xl font-bold text-gray-900 num">{q.paybackYears !== null ? `about ${q.paybackYears} years` : "n/a"}</p><p className="text-xs text-gray-500">Panels last 25+ years</p></div>
        <div className="card p-4"><p className="text-xs text-gray-500">Load it can run at once</p><p className="text-xl font-bold text-gray-900 num">{(s.runningW / 1000).toFixed(1)} kW</p><p className="text-xs text-gray-500">start-up surge up to {(s.surgeW / 1000).toFixed(1)} kW</p></div>
      </div>

      {q.plan && (
        <section className="card mt-6 break-inside-avoid p-5">
          <h2 className="flex items-center gap-2 font-bold text-gray-900"><CalendarClock className="size-5 text-yellow-700" />Pay monthly over 1 year</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-4">
            <div><p className="text-xs text-gray-500">Down payment ({q.plan.downPct}%)</p><p className="text-lg font-bold num">{rs(q.plan.down)}</p></div>
            <div><p className="text-xs text-gray-500">Then 12 payments of</p><p className="text-lg font-bold num">{rs(q.plan.monthly)}</p></div>
            <div><p className="text-xs text-gray-500">Service charge ({q.plan.ratePct}% a year)</p><p className="text-lg font-bold num">{rs(q.plan.serviceCharge)}</p></div>
            <div><p className="text-xs text-gray-500">Total you pay</p><p className="text-lg font-bold num">{rs(q.plan.totalPayable)}</p></div>
          </div>
          <p className="mt-2 text-xs text-gray-500">A flat service charge on the amount after the down payment, at the current standard rate, spread over 12 equal payments{q.plan.last !== q.plan.monthly ? ` (the last is ${rs(q.plan.last)})` : ""}. Subject to approval.</p>
        </section>
      )}

      <section className="card mt-6 break-inside-avoid p-5">
        <h2 className="font-bold text-gray-900">Roof and location check</h2>
        <p className={`mt-1 text-sm font-semibold ${check.verdict === "yes" ? "text-green-700" : check.verdict === "changes" ? "text-amber-700" : "text-red-700"}`}>{check.headline}</p>
        <ul className="mt-3 grid gap-2 md:grid-cols-2">
          {check.items.map((it) => { const Icon = ICON[it.status]; return <li key={it.title} className="flex gap-2 text-sm"><Icon className={`mt-0.5 size-4 shrink-0 ${TONE[it.status]}`} /><span><b>{it.title}.</b> <span className="text-gray-700">{it.detail}</span></span></li>; })}
        </ul>
        {!design.site?.roofSqft && <p className="mt-3 text-xs text-gray-500 print:hidden">Add your roof size and location on the <a href={`/design?d=${d}#site`} className="font-semibold text-yellow-700">design page</a> for a fuller check.</p>}
      </section>

      <section className="card mt-6 break-inside-avoid overflow-hidden">
        <h2 className="border-b border-gray-100 px-5 py-3 font-bold text-gray-900">How it's connected</h2>
        <div className="p-3 md:p-5"><WiringDiagram design={design} sizing={s} /></div>
      </section>

      <div className="mt-6 flex flex-wrap gap-3 print:hidden">
        <a href="#survey" className="btn-primary"><ClipboardCheck className="size-4" />Book a free site survey</a>
      </div>

      <details className="card mt-6 p-4 text-sm">
        <summary className="cursor-pointer font-semibold text-gray-900">The appliances this design is based on</summary>
        <ul className="mt-3 grid gap-1 text-gray-600 sm:grid-cols-2">
          {design.appliances.filter((a) => a.qty > 0).map((a, i) => <li key={i}>{a.qty} x {a.name} ({a.watts} W): {a.dayHours} h day, {a.nightHours} h night{a.backup && design.type === "hybrid" ? ", on backup" : ""}</li>)}
        </ul>
      </details>

      <p className="mt-4 text-xs text-gray-500">
        Prices are market rates from {rates.updated} for Tier-1 equipment. Panel output assumes {s.psh} peak sun hours in {design.city} and 20% losses.
        Systems up to 25 kW need no NEPRA licence or fee; your DISCO handles the net billing application. The site survey confirms the final price.
      </p>
      {q.notes.map((n) => <p key={n} className="mt-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{n}</p>)}

      <section id="survey" className="card mt-10 scroll-mt-24 p-5 md:p-6 print:hidden">
        <h2 className="text-xl font-bold text-gray-900">Book a free site survey</h2>
        <p className="mt-1 text-sm text-gray-600">Our engineer checks your roof and wiring, confirms this design and gives you a final price.</p>
        <div className="mt-5"><SurveyForm design={d} city={design.city} planOffered={!!q.plan} summary={`${s.pvKw} kW ${design.type}, ${s.panels} panels${s.batteryKwh ? `, ${s.batteryKwh} kWh battery` : ""}, estimate ${rs(q.total)}`} /></div>
      </section>
    </div>
  );
}
