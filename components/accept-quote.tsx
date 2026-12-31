"use client";
import { useActionState, useState } from "react";
import { CheckCircle2, Loader2, Plus } from "lucide-react";
import { rs } from "@/lib/i18n";
import { splitStages, STAGES } from "@/lib/renovate";
import { acceptQuote } from "@/app/(site)/quote/[token]/actions";
import { useT } from "./lang-provider";

export function AcceptQuote({ token, base, taxPct, options, stagePct, expired }: { token: string; base: number; taxPct: number; options: { name: string; price: number }[]; stagePct: number[]; expired: boolean }) {
  const t = useT();
  const [picked, setPicked] = useState<number[]>([]);
  const [state, action, pending] = useActionState(acceptQuote, {});
  const sub = base + picked.reduce((a, i) => a + options[i].price, 0), total = sub + Math.round((sub * taxPct) / 100), parts = splitStages(total, stagePct);
  return (
    <form action={action} className="card p-5 shadow-lg shadow-amber-900/5 md:p-6">
      <input type="hidden" name="token" value={token} /><input type="hidden" name="picked" value={picked.join(",")} />
      {options.length > 0 && <>
        <h2 className="font-bold text-gray-900">{t("Add if you like", "چاہیں تو شامل کریں")}</h2>
        <div className="mt-3 space-y-2">{options.map((o, i) => { const on = picked.includes(i); return <button key={o.name} type="button" onClick={() => setPicked(on ? picked.filter((x) => x !== i) : [...picked, i])} aria-pressed={on} className={`flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-xl border px-3 text-sm ${on ? "border-yellow-500 bg-yellow-50" : "border-gray-200 hover:border-yellow-300"}`}>{on ? <CheckCircle2 className="size-5 shrink-0 text-yellow-600" /> : <Plus className="size-5 shrink-0 text-gray-400" />}<span className="flex-1 text-start" dir="auto">{o.name}</span><b className="num">{rs(o.price, t.lang)}</b></button>; })}</div>
      </>}
      <div className="mt-5 border-t border-dashed border-gray-200 pt-4"><p className="text-sm text-gray-500">{t("Fixed price", "پکی قیمت")}</p><p className="text-4xl font-extrabold tracking-tight num" aria-live="polite">{rs(total, t.lang)}</p></div>
      <ol className="mt-4 divide-y divide-gray-100 text-sm">{stagePct.map((p, i) => <li key={i} className="flex justify-between gap-3 py-2"><span>{STAGES[i] ? t(STAGES[i].en, STAGES[i].ur) : t(`Stage ${i + 1}`, `مرحلہ ${i + 1}`)} <span className="text-gray-500">{p}%</span></span><b className="num">{rs(parts[i], t.lang)}</b></li>)}</ol>
      {expired ? <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{t("This quote has expired. Message us for a fresh one.", "اس کوٹیشن کی مدت ختم ہو گئی۔ نئے کے لیے پیغام بھیجیں۔")}</p> : <>
        <div className="mt-4"><label className="label" htmlFor="signName">{t("Type your full name to accept", "منظوری کے لیے اپنا پورا نام لکھیں")}</label><input id="signName" name="signName" defaultValue={state.values?.signName} className="input" autoComplete="name" /></div>
        {state.error && <p className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700" role="alert">{state.error}</p>}
        <button disabled={pending} className="btn-primary mt-4 w-full py-3 text-base">{pending && <Loader2 className="size-5 animate-spin" />}{t("Accept the quote", "کوٹیشن منظور کریں")}</button>
        <p className="mt-2 text-center text-xs text-gray-500">{t(`Then pay the ${stagePct[0]}% advance`, `پھر ${stagePct[0]}% ایڈوانس ادا کریں`)}</p>
      </>}
    </form>
  );
}
