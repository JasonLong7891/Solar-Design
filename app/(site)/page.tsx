import Link from "next/link";
import { ArrowRight, BadgeCheck, BatteryCharging, Calculator, CheckCircle2, ClipboardCheck, Cpu, FileCheck2, Gauge, HardHat, ShieldCheck, Smartphone, Sun, Zap } from "lucide-react";
import { DEFAULT_DESIGN, encodeDesign, inverterText, preset, quote, rs, type DesignInput } from "@/lib/solar";
import { getRates } from "@/lib/data";
import { POSTS } from "@/content/posts";
import { PostCard } from "@/components/post-card";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

const PACKAGES: { name: string; who: string; design: DesignInput }[] = [
  {
    name: "Essentials", who: "Fans, lights, fridge and TV through load shedding",
    design: { ...DEFAULT_DESIGN, backupHours: 6, appliances: [
      { ...preset("fan"), qty: 4, dayHours: 8, nightHours: 8, backup: true }, { ...preset("led"), qty: 8, dayHours: 0, nightHours: 6, backup: true },
      { ...preset("fridge"), qty: 1, dayHours: 11, nightHours: 13, backup: true }, { ...preset("tv"), qty: 1, dayHours: 2, nightHours: 4, backup: true },
      { ...preset("router"), qty: 1, dayHours: 11, nightHours: 13, backup: true }, { ...preset("motor05"), qty: 1, dayHours: 1, nightHours: 0 },
    ] },
  },
  { name: "Family home", who: "A 2-3 bedroom house with one inverter AC", design: DEFAULT_DESIGN },
  {
    name: "Large home", who: "Three inverter ACs, a deep freezer and a 1 HP motor",
    design: { ...DEFAULT_DESIGN, backupHours: 4, appliances: [
      { ...preset("fan"), qty: 8, dayHours: 8, nightHours: 8, backup: true }, { ...preset("led"), qty: 20, dayHours: 0, nightHours: 6, backup: true },
      { ...preset("fridge"), qty: 1, dayHours: 11, nightHours: 13, backup: true }, { ...preset("freezer"), qty: 1, dayHours: 11, nightHours: 13, backup: true },
      { ...preset("ac15"), qty: 3, dayHours: 6, nightHours: 5 }, { ...preset("tv"), qty: 2, dayHours: 2, nightHours: 4, backup: true },
      { ...preset("router"), qty: 1, dayHours: 11, nightHours: 13, backup: true }, { ...preset("washer"), qty: 1, dayHours: 1, nightHours: 0 },
      { ...preset("motor1"), qty: 1, dayHours: 1, nightHours: 0 }, { ...preset("iron"), qty: 1, dayHours: 0.5, nightHours: 0 },
    ] },
  },
];

export default async function Home() {
  const rates = await getRates();
  const packs = PACKAGES.map((p) => ({ ...p, design: { ...p.design, city: SITE.city }, q: quote({ ...p.design, city: SITE.city }, rates), code: encodeDesign({ ...p.design, city: SITE.city }) }));
  const latest = POSTS.slice(0, 3);
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-yellow-50 via-amber-50 to-orange-50">
        <div className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-yellow-300/30 blur-3xl" />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 md:px-6 lg:grid-cols-[1.1fr_1fr] lg:py-20">
          <div>
            <p className="pill-info"><Sun className="size-3.5" />Solar for Pakistani homes</p>
            <h1 className="mt-4 text-4xl font-extrabold leading-[1.05] tracking-tight text-gray-900 md:text-6xl">Solar designed around <span className="text-gradient">your appliances</span></h1>
            <p className="mt-5 max-w-xl text-lg text-gray-600">Tell us what you run: fans, ACs, fridge, motor. Get the right system size in kilowatts, a full quote with equipment and installation, and a free site survey.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/design" className="btn-primary px-5 py-3 text-base"><Calculator className="size-5" />Design my system</Link>
              <Link href="/survey" className="btn-ghost px-5 py-3 text-base"><ClipboardCheck className="size-5" />Book a free survey</Link>
            </div>
            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-600">
              {["Tier-1 panels", "Net billing paperwork handled", "No licence or fee up to 25 kW"].map((t) => <span key={t} className="inline-flex items-center gap-1.5"><CheckCircle2 className="size-4 text-green-600" />{t}</span>)}
            </div>
          </div>
          <div className="card relative p-5 shadow-xl shadow-amber-900/5">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Example: {packs[1].who.toLowerCase()}</p>
            <p className="mt-2 text-5xl font-extrabold tracking-tight text-gray-900 num">{packs[1].q.sizing.pvKw}<span className="ml-1 text-2xl">kW</span> <span className="text-lg font-bold text-gray-500">hybrid</span></p>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center text-sm">
              {([[Sun, `${packs[1].q.sizing.panels} panels`], [Cpu, `${inverterText(packs[1].q.sizing)} inverter`], [BatteryCharging, `${packs[1].q.sizing.batteryKwh} kWh battery`]] as const).map(([Icon, t]) => (
                <div key={t} className="rounded-xl bg-yellow-50 p-3"><Icon className="mx-auto size-5 text-yellow-600" /><p className="mt-1 font-semibold text-gray-900">{t}</p></div>
              ))}
            </div>
            <div className="mt-4 space-y-1.5 border-t border-dashed border-gray-200 pt-4 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">Installed, estimated</span><b className="num">{rs(packs[1].q.total)}</b></div>
              <div className="flex justify-between text-green-700"><span>Saves about</span><b className="num">{rs(packs[1].q.sizing.monthlySaving)}/month</b></div>
            </div>
            <Link href={`/design?d=${packs[1].code}`} className="btn-primary mt-5 w-full">Change it to match my home<ArrowRight className="size-4" /></Link>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-14 md:px-6">
        <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 md:text-3xl">From appliances to a working system in three steps</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {([
            [Calculator, "Add your appliances", "Pick from fans, lights, ACs, fridges, motors and more, or just enter the units on your bill."],
            [Gauge, "Get your design and quote", "System size in kW, panels, inverter and battery, with today's market prices and the full installation cost."],
            [HardHat, "Free survey, then installation", "Our engineer checks your roof and wiring, fixes the final price, installs and files your net billing application."],
          ] as const).map(([Icon, t, d], i) => (
            <div key={t} className="card p-6">
              <div className="flex items-center gap-3"><span className="icon-chip size-11"><Icon className="size-5" /></span><span className="text-sm font-bold text-yellow-700">Step {i + 1}</span></div>
              <h3 className="mt-4 text-lg font-bold text-gray-900">{t}</h3><p className="mt-1.5 text-sm text-gray-600">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Packages */}
      <section className="bg-gray-50/70">
        <div className="mx-auto max-w-7xl px-4 py-14 md:px-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div><h2 className="text-2xl font-extrabold tracking-tight text-gray-900 md:text-3xl">Popular designs</h2><p className="mt-1 text-gray-600">Priced today, installed, for {SITE.city}. Open one and change it to fit your home.</p></div>
            <Link href="/design" className="inline-flex items-center gap-1 text-sm font-semibold text-yellow-700 hover:text-yellow-800">Start from scratch<ArrowRight className="size-4" /></Link>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {packs.map((p, i) => (
              <div key={p.name} className={`card lift flex flex-col p-6 ${i === 1 ? "ring-2 ring-yellow-400" : ""}`}>
                {i === 1 && <span className="pill-brand mb-3 self-start">Most chosen</span>}
                <h3 className="text-lg font-bold text-gray-900">{p.name}</h3><p className="text-sm text-gray-500">{p.who}</p>
                <p className="mt-4 text-4xl font-extrabold text-gray-900 num">{p.q.sizing.pvKw}<span className="ml-1 text-xl">kW</span></p>
                <ul className="mt-4 space-y-2 text-sm text-gray-700">
                  <li className="flex gap-2"><Sun className="size-4 text-yellow-600" />{p.q.sizing.panels} x {p.q.sizing.panelW} W panels</li>
                  <li className="flex gap-2"><Cpu className="size-4 text-yellow-600" />{inverterText(p.q.sizing)} hybrid inverter</li>
                  <li className="flex gap-2"><BatteryCharging className="size-4 text-yellow-600" />{p.q.sizing.batteryKwh} kWh lithium battery</li>
                  <li className="flex gap-2"><Zap className="size-4 text-yellow-600" />about {p.q.sizing.monthlyGeneration} units a month</li>
                </ul>
                <div className="mt-auto pt-5">
                  <p className="text-xs text-gray-500">Installed, estimated</p><p className="text-2xl font-extrabold text-gray-900 num">{rs(p.q.total)}</p>
                  <p className="text-sm text-green-700">saves about {rs(p.q.sizing.monthlySaving)} a month</p>
                  <Link href={`/quote?d=${p.code}`} className={`${i === 1 ? "btn-primary" : "btn-ghost"} mt-4 w-full`}>See the full quote</Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Installation */}
      <section id="installation" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-14 md:px-6">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 md:text-3xl">Installation, done properly</h2>
            <p className="mt-3 text-gray-600">Most solar problems come from the installation, not the panels. Every quote includes the parts installers like to skip.</p>
            <Link href="/survey" className="btn-primary mt-6"><ClipboardCheck className="size-4" />Book a free site survey</Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {([
              [ClipboardCheck, "Site survey", "Roof space, direction, shade and strength checked before the final price."],
              [HardHat, "Galvanised structure", "Rust-proof steel, raised for cleaning and airflow, anchored for storms."],
              [ShieldCheck, "Protection and earthing", "DC and AC breakers, surge protection and a proper earth pit."],
              [FileCheck2, "Net billing paperwork", "DISCO application and bidirectional meter. No NEPRA licence or fee up to 25 kW."],
              [Smartphone, "App monitoring", "See what your panels make and what your home uses, on your phone."],
              [BadgeCheck, "Warranty and after-sales", "Brand warranty on every part, and a team to call if anything goes wrong."],
            ] as const).map(([Icon, t, d]) => (
              <div key={t} className="flex gap-3 rounded-2xl border border-gray-100 p-4"><span className="icon-chip size-10"><Icon className="size-5" /></span><div><b className="text-sm text-gray-900">{t}</b><p className="mt-0.5 text-sm text-gray-600">{d}</p></div></div>
            ))}
          </div>
        </div>
      </section>

      {/* Net billing */}
      <section className="bg-gradient-to-br from-gray-900 to-gray-800 text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 md:px-6 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <p className="pill bg-white/10 text-yellow-300">Policy update</p>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight md:text-3xl">Net billing in 2026, in plain words</h2>
            <p className="mt-3 text-gray-300">Since February, new solar users sell surplus units for far less than they pay for grid power. That changes what a good design looks like.</p>
            <Link href="/blog/net-metering-ends-net-billing-2026" className="btn mt-6 bg-yellow-400 text-gray-900 hover:bg-yellow-300">Read the full explainer<ArrowRight className="size-4" /></Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {([
              ["Rs 8-11", "paid per exported unit for new connections, against Rs 40+ to buy"],
              ["5 years", "length of new agreements, down from 7"],
              ["0 fee", "no NEPRA licence or fee for systems up to 25 kW"],
            ] as const).map(([k, v]) => <div key={k} className="rounded-2xl bg-white/5 p-5 ring-1 ring-white/10"><p className="text-2xl font-extrabold text-yellow-300">{k}</p><p className="mt-1 text-sm text-gray-300">{v}</p></div>)}
          </div>
        </div>
      </section>

      {/* Industrial */}
      <section className="mx-auto max-w-7xl px-4 py-14 md:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-gray-900 to-amber-900 p-8 text-white md:p-10">
          <div className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-yellow-400/20 blur-3xl" />
          <div className="relative grid items-center gap-6 md:grid-cols-[1.4fr_1fr]">
            <div>
              <p className="pill bg-white/10 text-yellow-300">Commercial and industrial</p>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight md:text-3xl">Industrial solar, up to 1 MW</h2>
              <p className="mt-2 text-gray-300">Factories, warehouses, cold storage, schools, hospitals and farms: rooftop or ground plants from 25 kW to 1 megawatt, with approvals and maintenance included.</p>
            </div>
            <div className="flex flex-wrap gap-3 md:justify-end">
              <Link href="/industrial" className="btn bg-yellow-400 px-5 py-3 text-gray-900 hover:bg-yellow-300">See industrial solutions<ArrowRight className="size-4" /></Link>
            </div>
          </div>
        </div>
      </section>

      {/* News */}
      <section className="bg-gray-50/70">
        <div className="mx-auto max-w-7xl px-4 py-14 md:px-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 md:text-3xl">Latest solar news & guides</h2>
            <Link href="/blog" className="inline-flex items-center gap-1 text-sm font-semibold text-yellow-700 hover:text-yellow-800">All articles<ArrowRight className="size-4" /></Link>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{latest.map((p) => <PostCard key={p.slug} post={p} />)}</div>
        </div>
      </section>
    </>
  );
}
