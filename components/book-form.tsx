"use client";
import { useActionState, useMemo, useState } from "react";
import { ArrowRight, CalendarCheck, Loader2, X } from "lucide-react";
import { rs } from "@/lib/i18n";
import { cartLink, type Cart } from "@/lib/cart";
import { CATEGORIES, type Category, type Service } from "@/lib/services";
import { SLOTS, dateText, slotText } from "@/lib/time";
import type { Day } from "@/lib/data";
import { book } from "@/app/(site)/book/actions";
import { useT } from "./lang-provider";
import { ContactFields } from "./contact-fields";
import { PickRow } from "./quick-pick";

export function BookForm({ services, start, days, plan, pay, wa }: { pay: string; wa: boolean; services: Service[]; start: Cart; days: Day[]; plan?: { price: number } }) {
  const t = useT();
  const [state, action, pending] = useActionState(book, {});
  const v = state.values ?? {};
  const [cart, setCart] = useState<Cart>(start);
  const [withPlan, setWithPlan] = useState(!!plan);
  const [cat, setCat] = useState<Category>(services.find((s) => start[s.id])?.cat ?? "electric");
  const free = days.find((d) => d.full.some((f) => !f));
  const [when, setWhen] = useState<{ date: string; slot: number } | null>(null);
  const [day, setDay] = useState(free?.date ?? days[0]?.date);
  const chosen = useMemo(() => services.filter((s) => (cart[s.id] ?? 0) > 0), [services, cart]);
  const total = chosen.reduce((a, s) => a + s.price * cart[s.id], 0) + (withPlan && plan ? plan.price : 0);
  const some = chosen.some((s) => s.from);
  const today = days.find((d) => d.date === day);
  const head = "text-xl font-bold text-gray-900";

  return (
    <form action={action} className="grid items-start gap-6 lg:grid-cols-[1.7fr_1fr]">
      <input type="hidden" name="cart" value={cartLink(cart)} /><input type="hidden" name="plan" value={withPlan && plan ? "home" : ""} />
      <input type="hidden" name="date" value={when?.date ?? ""} /><input type="hidden" name="slot" value={when?.slot ?? ""} />
      <div className="min-w-0 space-y-6">
        <section className="card p-5 md:p-6">
          <h2 className={head}>{t("1. What needs doing?", "1. کیا کام ہے؟")}</h2>
          <div className="mt-4 flex gap-2 overflow-x-auto [scrollbar-width:none]">{CATEGORIES.map((c) => <button key={c.id} type="button" onClick={() => setCat(c.id)} aria-pressed={cat === c.id} className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold ${cat === c.id ? "bg-yellow-600 text-white" : "bg-gray-100 text-gray-700 hover:bg-yellow-50"}`}>{t(c.en, c.ur)}</button>)}</div>
          <div className="mt-2 grid gap-x-8 md:grid-cols-2">{services.filter((s) => s.cat === cat).map((s) => <div key={s.id} className="border-b border-gray-100"><PickRow s={s} qty={cart[s.id] ?? 0} onChange={(n) => setCart((c) => ({ ...c, [s.id]: n }))} /></div>)}</div>
        </section>

        <section className="card p-5 md:p-6">
          <h2 className={head}>{t("2. When should we come?", "2. ہم کب آئیں؟")}</h2>
          <div className="mt-4 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
            {days.map((d) => { const full = d.full.every(Boolean); return (
              <button key={d.date} type="button" disabled={full} onClick={() => setDay(d.date)} aria-pressed={day === d.date} className={`shrink-0 cursor-pointer whitespace-nowrap rounded-xl border px-4 py-2.5 text-sm font-semibold disabled:cursor-default disabled:text-gray-400 ${day === d.date ? "border-yellow-500 bg-yellow-50 text-yellow-800" : "border-gray-200 text-gray-700 hover:border-yellow-300"}`}>{dateText(d.date, t.lang, true)}{full ? ` · ${t("full", "بھر گیا")}` : ""}</button>); })}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            {today && SLOTS.map((_, i) => { const on = when?.date === day && when?.slot === i, full = today.full[i]; return (
              <button key={i} type="button" disabled={full} onClick={() => setWhen({ date: day!, slot: i })} aria-pressed={on} className={`min-h-12 cursor-pointer rounded-xl border px-2 py-2.5 text-sm font-semibold disabled:cursor-default ${on ? "border-yellow-600 bg-yellow-600 text-white" : full ? "border-gray-100 bg-gray-50 text-gray-400" : "border-gray-200 text-gray-800 hover:border-yellow-400 hover:bg-yellow-50"}`}>{full ? t("Not free", "خالی نہیں") : slotText(i, t.lang)}</button>); })}
          </div>
          <p className="mt-3 text-sm text-gray-500">{t("Closed on Sundays. For a burning smell or sparks, switch off the main breaker and call us instead.", "اتوار کو چھٹی۔ جلنے کی بو یا چنگاری ہو تو مین بریکر بند کریں اور ہمیں کال کریں۔")}</p>
        </section>

        <section className="card p-5 md:p-6">
          <h2 className={head}>{t("3. Where are we coming?", "3. ہم کہاں آئیں؟")}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2"><ContactFields v={v} noteLabel={t("What do you see or hear? (optional)", "مسئلہ کیا ہے؟ (اختیاری)")} notePlaceholder={t("The breaker trips when the AC and the motor run together", "اے سی اور موٹر ساتھ چلیں تو بریکر گر جاتا ہے")} /></div>
        </section>
      </div>

      <aside className="card min-w-0 p-5 shadow-lg shadow-amber-900/5 md:p-6 lg:sticky lg:top-32">
        <h2 className={head}>{t("Your visit", "آپ کا وزٹ")}</h2>
        <ul className="mt-3 divide-y divide-gray-100 text-sm">
          {withPlan && plan && <li className="flex items-center justify-between gap-3 py-2.5"><span>{t("Home Care, one year", "ہوم کیئر، ایک سال")}</span><span className="flex items-center gap-2"><b className="num">{rs(plan.price, t.lang)}</b><button type="button" onClick={() => setWithPlan(false)} aria-label={t("Remove Home Care", "ہوم کیئر ہٹائیں")} className="cursor-pointer text-gray-400 hover:text-red-600"><X className="size-4" /></button></span></li>}
          {chosen.map((s) => <li key={s.id} className="flex justify-between gap-3 py-2.5"><span>{t(s.en, s.ur)}{cart[s.id] > 1 && <> × <span className="num">{cart[s.id]}</span></>}</span><b className="shrink-0 num">{rs(s.price * cart[s.id], t.lang)}</b></li>)}
          {!chosen.length && !(withPlan && plan) && <li className="py-3 text-gray-500">{t("No jobs chosen yet.", "ابھی کوئی کام نہیں چنا۔")}</li>}
          <li className="flex justify-between gap-3 py-2.5"><span>{t("Coming to you", "آپ کے گھر تک آنا")}</span><b className="text-green-700">{t("Included", "شامل ہے")}</b></li>
          <li className="flex justify-between gap-3 py-2.5"><span>{t("Time", "وقت")}</span><b className="text-end">{when ? `${dateText(when.date, t.lang, true)}${t(", ", "، ")}${slotText(when.slot, t.lang)}` : t("Choose a time", "وقت چنیں")}</b></li>
        </ul>
        <div className="mt-2 flex items-baseline justify-between border-t border-dashed border-gray-200 pt-4"><span className="text-sm text-gray-500">{some ? t("Labour, from", "مزدوری، کم از کم") : t("Labour", "مزدوری")}</span><b className="text-3xl font-extrabold tracking-tight num">{rs(total, t.lang)}</b></div>
        <p className="mt-2 text-sm text-gray-500">{t(`No advance. Pay after the work, by ${pay}. Parts cost extra, with the receipt.`, `کوئی ایڈوانس نہیں۔ ادائیگی کام کے بعد: ${pay}۔ سامان کی قیمت الگ، رسید کے ساتھ۔`)}</p>
        {state.error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700" role="alert">{state.error}</p>}
        <button disabled={pending} className="btn-primary mt-4 w-full py-3 text-base">{pending ? <Loader2 className="size-5 animate-spin" /> : <CalendarCheck className="size-5" />}{t("Book this visit", "یہ وزٹ بک کریں")}<ArrowRight className="size-4 rtl:rotate-180" /></button>
        {wa && <p className="mt-2 text-center text-xs text-gray-500">{t("Next: send it to us on WhatsApp", "اگلا قدم: واٹس ایپ پر ہمیں بھیجیں")}</p>}
      </aside>
    </form>
  );
}
