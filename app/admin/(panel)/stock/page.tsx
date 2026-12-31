import type { Metadata } from "next";
import { listStock } from "@/lib/data";
import { Notice } from "@/components/notice";
import { saveStock } from "@/app/admin/actions";

export const metadata: Metadata = { title: "Van stock", robots: { index: false } };
export default async function Stock({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  const [rows, sp] = await Promise.all([listStock(), searchParams]);
  const cells = (r?: (typeof rows)[number]) => <>
    <input type="hidden" name="id" value={r?.id ?? ""} />
    <input name="name" defaultValue={r?.name} required className="input" placeholder="Breaker 20 A" aria-label="Part" /><input name="unit" defaultValue={r?.unit} className="input" placeholder="pieces" aria-label="Unit" />
    <input name="qty" defaultValue={r?.qty ?? ""} inputMode="numeric" className={`input text-end ${r && r.qty < r.min ? "border-orange-400! bg-orange-50!" : ""}`} placeholder="0" aria-label="On the van" /><input name="min" defaultValue={r?.min ?? ""} inputMode="numeric" className="input text-end" placeholder="5" aria-label="Minimum" />
  </>;
  const grid = "grid min-w-[640px] grid-cols-[2fr_1fr_6rem_6rem_9.5rem] items-center gap-2";
  return (
    <>
      <Notice ok={sp.ok} err={sp.err} />
      <h1 className="text-[28px] font-extrabold tracking-tight">Van stock</h1><p className="text-sm text-mut">Parts below their minimum show up in the to-do list on the schedule.</p>
      <div className="card mt-5 overflow-x-auto p-5"><div className={`${grid} mb-2 text-xs font-semibold text-mut`}><span>Part</span><span>Unit</span><span className="text-end">On the van</span><span className="text-end">Minimum</span><span /></div>
        <div className="space-y-2">{rows.map((r) => <form key={`${r.id}-${r.qty}-${r.min}-${r.name}`} action={saveStock} className={grid}>{cells(r)}<span className="flex gap-1"><button className="btn-ghost py-2">Save</button><button name="act" value="delete" className="btn px-2 py-2 text-gray-500 hover:text-red-600">Remove</button></span></form>)}
          <form key={`new-${rows.length}`} action={saveStock} className={`${grid} border-t border-gray-100 pt-3`}>{cells()}<button className="btn-primary py-2">Add part</button></form></div></div>
    </>
  );
}
