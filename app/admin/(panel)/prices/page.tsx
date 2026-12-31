import type { Metadata } from "next";
import { getPrices } from "@/lib/data";
import { CATEGORIES, SERVICES } from "@/lib/services";
import { Notice } from "@/components/notice";
import { savePriceList } from "@/app/admin/actions";

export const metadata: Metadata = { title: "Prices", robots: { index: false } };
const PLANS: [string, string][] = [["home", "Home Care, a year"], ["biz_basic", "Business Basic, a month per site"], ["biz_standard", "Business Standard, a month per site"], ["biz_priority", "Business Priority, a month per site"]];
export default async function Prices({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  const [p, sp] = await Promise.all([getPrices(), searchParams]);
  const field = (id: string, label: string, hint?: string) => <div key={id}><label className="label" htmlFor={id}>{label}</label><input id={id} name={id} inputMode="numeric" defaultValue={p[id]} className="input" />{hint && <p className="mt-1 text-xs text-mut">{hint}</p>}</div>;
  return (
    <>
      <Notice ok={sp.ok} err={sp.err} />
      <h1 className="text-[28px] font-extrabold tracking-tight">Prices</h1><p className="text-sm text-mut">Labour prices in rupees. Bookings already made keep the price the customer saw.</p>
      <form action={savePriceList} className="mt-5 space-y-5">
        {CATEGORIES.map((c) => <section key={c.id} className="card p-5"><h2 className="font-bold">{c.en}</h2><div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{SERVICES.filter((s) => s.cat === c.id).map((s) => field(s.id, s.en, s.from ? "Shown as a “from” price" : undefined))}</div></section>)}
        <section className="card p-5"><h2 className="font-bold">Plans</h2><div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{PLANS.map(([id, l]) => field(id, l))}</div></section>
        <div className="flex flex-wrap gap-3"><button className="btn-primary">Save prices</button><button name="reset" value="1" className="btn-ghost">Reset to the December 2026 defaults</button></div>
      </form>
    </>
  );
}
