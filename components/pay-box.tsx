"use client";
import { useActionState, useState } from "react";
import { Banknote, Check, Copy, Landmark, Loader2, MessageCircle, Smartphone } from "lucide-react";
import { rs } from "@/lib/i18n";
import { waLink } from "@/lib/phone";
import type { Method } from "@/lib/business";
import type { FormState } from "@/lib/form-values";
import { useT } from "./lang-provider";

export interface PayProps {
  amount: number;
  /** What the money is for, as it appears on the account: S-1001 or Q-1002. */
  refText: string;
  accounts: { id: Method; title: string; number: string; bank?: string }[];
  whatsapp: string; proof: Record<string, string>;
  action: (s: FormState, f: FormData) => Promise<FormState>;
  hidden: Record<string, string | number>;
  cashNote: string;
}
const ICON = { cash: Banknote, jazzcash: Smartphone, easypaisa: Smartphone, bank: Landmark };

/** Pay by JazzCash, Easypaisa, bank or cash: shows where to send it, then takes the transaction number. */
export function PayBox({ amount, refText, accounts, whatsapp, proof, action, hidden, cashNote }: PayProps) {
  const t = useT();
  const names: Record<Method, string> = { cash: t("Cash", "نقد"), jazzcash: t("JazzCash", "جاز کیش"), easypaisa: t("Easypaisa", "ایزی پیسہ"), bank: t("Bank or Raast", "بینک یا راست") };
  const methods: Method[] = [...accounts.map((a) => a.id), "cash"];
  const [m, setM] = useState<Method>(methods[0]);
  const [copied, setCopied] = useState(false);
  const [state, run, pending] = useActionState(action, {});
  const acc = accounts.find((a) => a.id === m);
  return (
    <div>
      <div className="flex flex-wrap gap-2">{methods.map((x) => { const I = ICON[x]; return <button key={x} type="button" onClick={() => { setM(x); setCopied(false); }} aria-pressed={m === x} className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-4 text-sm font-semibold ${m === x ? "border-yellow-500 bg-yellow-50 text-yellow-800" : "border-gray-200 text-gray-700 hover:border-yellow-300"}`}><I className="size-4" />{names[x]}</button>; })}</div>
      {acc ? (
        <form action={run} className="mt-4 space-y-3">
          {Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}<input type="hidden" name="method" value={m} />
          <div className="rounded-xl bg-gray-50 p-4 text-sm">
            <p className="text-gray-600">{t(`Send ${rs(amount)} to`, `${rs(amount, "ur")} یہاں بھیجیں`)}</p>
            <div className="mt-1 flex flex-wrap items-center gap-3"><b className="text-lg text-gray-900 num" dir="ltr">{acc.number}</b><button type="button" onClick={() => { navigator.clipboard?.writeText(acc.number.replace(/[\s-]/g, "")).then(() => setCopied(true)).catch(() => {}); }} className="inline-flex min-h-9 cursor-pointer items-center gap-1 text-sm font-semibold text-yellow-700">{copied ? <Check className="size-4" /> : <Copy className="size-4" />}{copied ? t("Copied", "کاپی ہو گیا") : t("Copy", "کاپی")}</button></div>
            <p className="text-gray-700">{[acc.title, acc.bank].filter(Boolean).join(" · ")}</p>
            <p className="mt-2 text-gray-600">{t("Write", "حوالے میں لکھیں:")} <b><bdi dir="ltr">{refText}</bdi></b> {t("as the reference.", "")}</p>
          </div>
          <div><label className="label" htmlFor={`txn-${refText}`}>{t("Transaction ID from the message you get", "پیغام میں آنے والا ٹرانزیکشن آئی ڈی")}</label><input id={`txn-${refText}`} name="txn" required minLength={5} maxLength={60} className="input" dir="ltr" autoComplete="off" /></div>
          {state.error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700" role="alert">{state.error}</p>}
          <div className="flex flex-wrap gap-2">
            <button disabled={pending} className="btn-primary">{pending && <Loader2 className="size-4 animate-spin" />}{t("I have paid", "میں نے ادائیگی کر دی")}</button>
            {whatsapp && <a href={waLink(whatsapp, proof[m] ?? "")} target="_blank" rel="noreferrer" className="btn-ghost"><MessageCircle className="size-4" />{t("Send the screenshot", "اسکرین شاٹ بھیجیں")}</a>}
          </div>
        </form>
      ) : <p className="mt-4 rounded-xl bg-gray-50 p-4 text-sm text-gray-700">{cashNote}</p>}
    </div>
  );
}
