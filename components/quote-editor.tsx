"use client";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { asLang, rs, type Lang } from "@/lib/i18n";
import { LEVELS, SIZES, STAGES, quoteLines, splitStages, type Room } from "@/lib/renovate";
import { saveQuote } from "@/app/admin/actions";
import { phoneText } from "@/lib/phone";

interface Line { key: number; name: string; qty: string; price: string }
export interface QuoteDraft {
  id?: number; jobId?: number | null; name: string; phone: string; lang: string; address: string; title: string;
  lines: { name: string; qty: number; price: number }[]; options: { name: string; price: number }[];
  taxPct: number; stagePct: number[]; startOn: string | null; days: number; techId: number | null; validUntil: string; excluded: string;
}
let next = 1;
const line = (name = "", qty = 1, price = 0): Line => ({ key: next++, name, qty: String(qty), price: price ? String(price) : "" });
const num = (s: string) => Number(s.replace(/,/g, "")) || 0;

/** The quote form: lines, extras, tax, payment stages and dates, with the total always in view. */
export function QuoteEditor({ draft, team }: { draft: QuoteDraft; team: { id: number; name: string; role: string }[] }) {
  const [lines, setLines] = useState<Line[]>(draft.lines.length ? draft.lines.map((l) => line(l.name, l.qty, l.price)) : [line()]);
  const [opts, setOpts] = useState<Line[]>(draft.options.map((o) => line(o.name, 1, o.price)));
  const [tax, setTax] = useState(String(draft.taxPct));
  const [stages, setStages] = useState(draft.stagePct.map(String));
  const [lang, setLang] = useState<Lang>(asLang(draft.lang));
  const [tpl, setTpl] = useState<{ room: Room; size: number; level: number }>({ room: "bathroom", size: 1, level: 1 });
  const base = lines.reduce((a, l) => a + (num(l.qty) || 1) * num(l.price), 0), total = base + Math.round((base * num(tax)) / 100);
  const pct = stages.map(num), sum = pct.reduce((a, b) => a + b, 0), parts = sum === 100 ? splitStages(total, pct) : [];
  const set = (list: Line[], put: (l: Line[]) => void, key: number, f: Partial<Line>) => put(list.map((l) => (l.key === key ? { ...l, ...f } : l)));
  const small = "rounded-lg border border-gray-200 bg-white px-2 py-2 text-sm";
  return (
    <form action={saveQuote} className="grid items-start gap-5 lg:grid-cols-[1.7fr_1fr]">
      <input type="hidden" name="id" value={draft.id ?? ""} /><input type="hidden" name="jobId" value={draft.jobId ?? ""} />
      <div className="space-y-5">
        <section className="card grid gap-3 p-5 sm:grid-cols-2">
          <div><label className="label" htmlFor="qname">Customer</label><input id="qname" name="name" required defaultValue={draft.name} className="input" /></div>
          <div><label className="label" htmlFor="qphone">WhatsApp mobile</label><input id="qphone" name="phone" required defaultValue={draft.phone && phoneText(draft.phone)} className="input" inputMode="tel" /></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="qaddress">Address</label><input id="qaddress" name="address" defaultValue={draft.address} className="input" /></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="qtitle">Title the customer sees</label><input id="qtitle" name="title" required defaultValue={draft.title} className="input" placeholder="New bathroom, 40 sq ft" dir="auto" /></div>
        </section>
        <section className="card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-bold">Work and materials</h2>
            <div className="flex flex-wrap items-center gap-2 text-sm"><select value={tpl.room} onChange={(e) => setTpl({ ...tpl, room: e.target.value as Room })} aria-label="Room" className={small}><option value="bathroom">Bathroom</option><option value="kitchen">Kitchen</option></select><select value={tpl.size} onChange={(e) => setTpl({ ...tpl, size: Number(e.target.value) })} aria-label="Size" className={small}>{SIZES[tpl.room].map((s, i) => <option key={i} value={i}>{s[0]}</option>)}</select><select value={tpl.level} onChange={(e) => setTpl({ ...tpl, level: Number(e.target.value) })} aria-label="Finish" className={small}>{LEVELS.map((l, i) => <option key={i} value={i}>{l[0]}</option>)}</select><button type="button" onClick={() => setLines(quoteLines(tpl.room, tpl.size, tpl.level, lang).map((l) => line(l.name, l.qty, l.price)))} className="btn-ghost py-2">Fill from template</button></div></div>
          <div className="mt-3 space-y-2">{lines.map((l) => <div key={l.key} className="grid grid-cols-[1fr_4rem_7rem_2.5rem] items-center gap-2">
            <input name="lineName" value={l.name} onChange={(e) => set(lines, setLines, l.key, { name: e.target.value })} className="input" placeholder="What is done or supplied" aria-label="Line" dir="auto" /><input name="lineQty" value={l.qty} onChange={(e) => set(lines, setLines, l.key, { qty: e.target.value })} className="input px-2 text-center" inputMode="numeric" aria-label="Quantity" /><input name="linePrice" value={l.price} onChange={(e) => set(lines, setLines, l.key, { price: e.target.value })} className="input text-end" inputMode="numeric" placeholder="Rs each" aria-label="Price each" /><button type="button" onClick={() => setLines(lines.filter((x) => x.key !== l.key))} aria-label="Remove line" className="grid size-10 cursor-pointer place-items-center text-gray-400 hover:text-red-600"><Trash2 className="size-4" /></button></div>)}</div>
          <button type="button" onClick={() => setLines([...lines, line()])} className="btn-ghost mt-3 py-2"><Plus className="size-4" />Add a line</button>
        </section>
        <section className="card p-5"><h2 className="font-bold">Extras the customer can add</h2>
          <div className="mt-3 space-y-2">{opts.map((l) => <div key={l.key} className="grid grid-cols-[1fr_7rem_2.5rem] items-center gap-2"><input name="optName" value={l.name} onChange={(e) => set(opts, setOpts, l.key, { name: e.target.value })} className="input" placeholder="Rain shower" aria-label="Extra" dir="auto" /><input name="optPrice" value={l.price} onChange={(e) => set(opts, setOpts, l.key, { price: e.target.value })} className="input text-end" inputMode="numeric" placeholder="Rs" aria-label="Extra price" /><button type="button" onClick={() => setOpts(opts.filter((x) => x.key !== l.key))} aria-label="Remove extra" className="grid size-10 cursor-pointer place-items-center text-gray-400 hover:text-red-600"><Trash2 className="size-4" /></button></div>)}</div>
          <button type="button" onClick={() => setOpts([...opts, line()])} className="btn-ghost mt-3 py-2"><Plus className="size-4" />Add an extra</button>
          <div className="mt-4"><label className="label" htmlFor="excluded">Not included (blank shows the standard note on hidden damage)</label><textarea id="excluded" name="excluded" rows={2} defaultValue={draft.excluded} className="input" dir="auto" /></div>
        </section>
      </div>
      <aside className="card space-y-4 p-5 lg:sticky lg:top-6">
        <div><p className="text-sm text-mut">Total before extras</p><p className="text-3xl font-extrabold tracking-tight num">{rs(total)}</p></div>
        <div><label className="label" htmlFor="taxPct">Punjab sales tax, % (0 if you don&apos;t charge it)</label><input id="taxPct" name="taxPct" value={tax} onChange={(e) => setTax(e.target.value)} className="input" inputMode="numeric" /></div>
        <fieldset><legend className="label">Payment stages, %</legend><div className="space-y-2">{stages.map((s, i) => <div key={i} className="grid grid-cols-[1fr_4rem_6.5rem] items-center gap-2 text-sm"><span>{STAGES[i]?.en ?? `Stage ${i + 1}`}</span><input name="stage" value={s} onChange={(e) => setStages(stages.map((x, n) => (n === i ? e.target.value : x)))} className="input px-2 text-center" inputMode="numeric" aria-label={`${STAGES[i]?.en ?? `Stage ${i + 1}`} percent`} /><b className="text-end num">{parts[i] !== undefined ? rs(parts[i]) : ""}</b></div>)}</div>{sum !== 100 && <p className="mt-2 text-sm font-semibold text-red-700">These add up to {sum}%. They must make 100%.</p>}</fieldset>
        <div className="grid grid-cols-2 gap-2"><div><label className="label" htmlFor="startOn">Start date</label><input id="startOn" type="date" name="startOn" defaultValue={draft.startOn ?? ""} className="input px-2" /></div><div><label className="label" htmlFor="days">Working days</label><input id="days" name="days" defaultValue={draft.days} className="input" inputMode="numeric" /></div></div>
        <div><label className="label" htmlFor="techId">Who does the work</label><select id="techId" name="techId" defaultValue={draft.techId ?? ""} className="input"><option value="">Decide later</option>{team.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.role})</option>)}</select></div>
        <div className="grid grid-cols-2 gap-2"><div><label className="label" htmlFor="validUntil">Valid until</label><input id="validUntil" type="date" name="validUntil" required defaultValue={draft.validUntil} className="input px-2" /></div><div><label className="label" htmlFor="qlang">Customer&apos;s language</label><select id="qlang" name="lang" value={lang} onChange={(e) => setLang(asLang(e.target.value))} className="input"><option value="en">English</option><option value="ur">Urdu</option></select></div></div>
        <button className="btn-primary w-full py-3">Save the quote</button>
      </aside>
    </form>
  );
}
