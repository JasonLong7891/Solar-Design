import type { Metadata } from "next";
import { BatteryCharging, Building2, ClipboardCheck, Cpu, Factory, FileCheck2, Gauge, GraduationCap, Hospital, LineChart, Snowflake, Sprout, Warehouse, Wrench } from "lucide-react";
import { CITIES, planFor, rs } from "@/lib/solar";
import { getRates } from "@/lib/data";
import { industrialEstimate } from "@/lib/industrial";
import { SITE } from "@/lib/site";
import { IndustrialForm } from "@/components/industrial-form";

export const metadata: Metadata = { title: "Industrial and commercial solar up to 1 MW", description: "Rooftop and ground-mounted solar for factories, warehouses, schools, hospitals and farms, from 25 kW to 1 MW." };
export const dynamic = "force-dynamic";

const SIZES = [50, 100, 250, 500, 1000];

export default async function Industrial() {
  const rates = await getRates();
  const psh = CITIES.find((c) => c.name === SITE.city)?.psh ?? 4.8;
  const rows = SIZES.map((kw) => ({ ...industrialEstimate(kw, psh, rates), plan: planFor(industrialEstimate(kw, psh, rates).total, kw, rates) }));
  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-gray-900 via-gray-800 to-amber-900 text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-yellow-400/20 blur-3xl" />
        <div className="mx-auto max-w-7xl px-4 py-14 md:px-6 lg:py-20">
          <p className="pill bg-white/10 text-yellow-300"><Factory className="size-3.5" />Commercial and industrial</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-extrabold leading-[1.05] tracking-tight md:text-6xl">Solar for business, <span className="text-yellow-300">up to 1 MW</span></h1>
          <p className="mt-5 max-w-2xl text-lg text-gray-300">Rooftop and ground-mounted plants from 25 kW to 1 megawatt for factories, warehouses, schools, hospitals, offices and farms. Designed, approved, installed and maintained by one team.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#enquiry" className="btn bg-yellow-400 px-5 py-3 text-base text-gray-900 hover:bg-yellow-300"><ClipboardCheck className="size-5" />Request a site assessment</a>
            <a href="#sizes" className="btn border border-white/20 px-5 py-3 text-base text-white hover:bg-white/10"><Gauge className="size-5" />See typical sizes</a>
          </div>
          <div className="mt-10 grid max-w-3xl grid-cols-3 gap-3">
            {([["25 kW-1 MW", "plant sizes"], ["1 MW", "net billing limit per connection"], ["12 months", "monthly payment plan"]] as const).map(([k, v]) => <div key={k} className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10"><p className="text-xl font-extrabold text-yellow-300 md:text-2xl">{k}</p><p className="text-sm text-gray-300">{v}</p></div>)}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 md:px-6">
        <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 md:text-3xl">Who we build for</h2>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {([[Factory, "Factories and mills"], [Warehouse, "Warehouses and sheds"], [Snowflake, "Cold storage"], [GraduationCap, "Schools and colleges"], [Hospital, "Hospitals and clinics"], [Building2, "Offices and plazas"], [Sprout, "Farms and tube wells"], [Gauge, "Petrol pumps and shops"]] as const).map(([Icon, t]) => (
            <div key={t} className="card flex items-center gap-3 p-4"><span className="icon-chip size-10"><Icon className="size-5" /></span><b className="text-sm text-gray-900">{t}</b></div>
          ))}
        </div>
      </section>

      <section id="sizes" className="scroll-mt-24 bg-gray-50/70">
        <div className="mx-auto max-w-7xl px-4 py-14 md:px-6">
          <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 md:text-3xl">Typical plant sizes</h2>
          <p className="mt-1 text-gray-600">Indicative, on-grid with net billing, for {SITE.city}. Your site assessment fixes the design and price.</p>
          <div className="card mt-6 overflow-x-auto">
            <table className="w-full min-w-[760px]">
              <thead><tr><th className="th">Size</th><th className="th text-right">Panels</th><th className="th text-right">Roof space</th><th className="th text-right">Or open land</th><th className="th text-right">Units a month</th><th className="th text-right">Indicative price</th><th className="th text-right">Or a month (12)</th></tr></thead>
              <tbody>{rows.map((r) => (
                <tr key={r.kw}>
                  <td className="td font-bold">{r.kw >= 1000 ? "1 MW" : `${r.kw} kW`}</td>
                  <td className="td text-right num">{r.panels.toLocaleString("en-PK")}</td>
                  <td className="td text-right num">{r.roofSqft.toLocaleString("en-PK")} sq ft</td>
                  <td className="td text-right num">{r.landAcres} acres</td>
                  <td className="td text-right num">{r.monthlyUnits.toLocaleString("en-PK")}</td>
                  <td className="td text-right font-semibold num">{rs(r.total)}<span className="block text-xs font-normal text-gray-500">{rs(r.perKw)} per kW</span></td>
                  <td className="td text-right num">{r.plan ? <>{rs(r.plan.monthly)}<span className="block text-xs text-gray-500">after {rs(r.plan.down)} down</span></> : "-"}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-gray-500">Monthly payments: {rates.downPaymentPct}% down, then 12 payments with a {rates.interestRatePct}% a year service charge. Prices as of {rates.updated}.</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 md:px-6">
        <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 md:text-3xl">What's included</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {([
            [LineChart, "Energy audit", "We read a year of your bills and your load profile, so the plant matches when you actually use power."],
            [Wrench, "Structural check", "Roof sheets, purlins and slabs are checked for the extra weight and wind load. Raised or ground structures where needed."],
            [Cpu, "Tier-1 equipment", "N-type panels and string inverters from 50 to 350 kW each, with monitoring for every string."],
            [BatteryCharging, "Battery storage (optional)", "Cut peak-hour and generator costs by storing midday solar for the evening shift."],
            [FileCheck2, "Approvals", "Net billing application, load-flow study for the DISCO where required, and the NEPRA fee of Rs 1,000 per kW above 25 kW. The plant can't be bigger than your sanctioned load."],
            [Gauge, "Operation and maintenance", "Remote monitoring, scheduled cleaning and a yearly performance report, so output stays where it should."],
          ] as const).map(([Icon, t, d]) => (
            <div key={t} className="card p-5"><span className="icon-chip size-10"><Icon className="size-5" /></span><h3 className="mt-3 font-bold text-gray-900">{t}</h3><p className="mt-1 text-sm text-gray-600">{d}</p></div>
          ))}
        </div>
      </section>

      <section id="enquiry" className="scroll-mt-24 bg-gradient-to-b from-yellow-50/70 to-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-[1fr_1.5fr] md:px-6">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 md:text-3xl">Request a site assessment</h2>
            <p className="mt-3 text-gray-600">Tell us about your site. An engineer visits, studies your bills and load, and gives you a design, a fixed price and the payback period.</p>
          </div>
          <div className="card p-5 md:p-6"><IndustrialForm /></div>
        </div>
      </section>
    </>
  );
}
