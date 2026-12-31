"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus } from "lucide-react";
import { rs } from "@/lib/i18n";
import { cartLink, type Cart } from "@/lib/cart";
import type { Service } from "@/lib/services";
import { Price } from "./price";
import { ServiceIcon } from "./service-icon";
import { useT } from "./lang-provider";

/** One line of the price list with + and - buttons. */
export function PickRow({ s, qty, onChange }: { s: Service; qty: number; onChange: (n: number) => void }) {
  const t = useT();
  const name = t(s.en, s.ur);
  return (
    <div className="flex items-center gap-3 py-2.5">
      <span className="icon-chip size-10"><ServiceIcon name={s.icon} className="size-5" /></span>
      <div className="min-w-0 flex-1"><b className="block text-sm font-semibold text-gray-900">{name}</b><span className="text-sm text-gray-500 num"><Price t={t} n={s.price} from={s.from} small="" /></span></div>
      {qty === 0 ? (
        <button type="button" onClick={() => onChange(1)} className="btn-ghost px-3 py-2" aria-label={`${t("Add", "شامل کریں")}: ${name}`}><Plus className="size-4" />{t("Add", "شامل")}</button>
      ) : (
        <div className="flex items-center rounded-xl border border-yellow-300 bg-yellow-50" dir="ltr">
          <button type="button" onClick={() => onChange(qty - 1)} className="grid size-10 cursor-pointer place-items-center text-yellow-800" aria-label={`${t("One less", "ایک کم")}: ${name}`}><Minus className="size-4" /></button>
          <b className="w-6 text-center num" aria-live="polite">{qty}</b>
          <button type="button" onClick={() => onChange(Math.min(20, qty + 1))} className="grid size-10 cursor-pointer place-items-center text-yellow-800" aria-label={`${t("One more", "ایک اور")}: ${name}`}><Plus className="size-4" /></button>
        </div>
      )}
    </div>
  );
}

export function QuickPick({ services, start }: { services: Service[]; start: Cart }) {
  const t = useT();
  const [cart, setCart] = useState<Cart>(start);
  const total = services.reduce((a, s) => a + (cart[s.id] ?? 0) * s.price, 0);
  return (
    <div className="card relative p-5 shadow-xl shadow-amber-900/5">
      <h2 className="text-lg font-bold text-gray-900">{t("What needs fixing?", "کیا ٹھیک کروانا ہے؟")}</h2>
      <div className="mt-1 divide-y divide-gray-100">{services.map((s) => <PickRow key={s.id} s={s} qty={cart[s.id] ?? 0} onChange={(n) => setCart((c) => ({ ...c, [s.id]: n }))} />)}</div>
      <div className="mt-3 flex items-baseline justify-between border-t border-dashed border-gray-200 pt-4"><span className="text-sm text-gray-500">{t("Labour for one visit", "ایک وزٹ کی مزدوری")}</span><b className="text-3xl font-extrabold tracking-tight text-gray-900 num">{rs(total, t.lang)}</b></div>
      <Link href={`/book?c=${cartLink(cart)}`} className="btn-primary mt-4 w-full py-3">{t("Choose a time", "وقت چنیں")}<ArrowRight className="size-4 rtl:rotate-180" /></Link>
    </div>
  );
}
