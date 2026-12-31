"use client";
import { useActionState } from "react";
import { CalendarCheck, Loader2 } from "lucide-react";
import type { Day } from "@/lib/data";
import { SLOTS, dateText, slotText } from "@/lib/time";
import { requestVisit } from "@/app/(site)/renovate/actions";
import { ContactFields } from "./contact-fields";
import { useT } from "./lang-provider";

const TYPES: [string, string][] = [["Shop", "دکان"], ["Restaurant or café", "ریسٹورنٹ یا کیفے"], ["Clinic or hospital", "کلینک یا ہسپتال"], ["School or academy", "اسکول یا اکیڈمی"], ["Office", "دفتر"], ["Factory or warehouse", "فیکٹری یا گودام"], ["Other", "دوسرا"]];

/** The free-visit form used on the kitchen and bathroom page and the business page. */
export function VisitForm({ kind, days, hidden = {} }: { kind: "renovation" | "business"; days: Day[]; hidden?: Record<string, string | number> }) {
  const t = useT();
  const [state, action, pending] = useActionState(requestVisit, {});
  const v = state.values ?? {};
  const open = days.flatMap((d) => SLOTS.map((_, slot) => ({ date: d.date, slot, full: d.full[slot] }))).filter((x) => !x.full);
  return (
    <form action={(f) => { const [d, s] = String(f.get("when") ?? "").split("|"); f.set("date", d ?? ""); f.set("slot", s ?? ""); action(f); }} className="grid gap-4 sm:grid-cols-2">
      <input type="hidden" name="kind" value={kind} />{Object.entries(hidden).map(([k, x]) => <input key={k} type="hidden" name={k} value={x} />)}
      {kind === "business" && <>
        <div><label className="label" htmlFor="company">{t("Business name", "کاروبار کا نام")}</label><input id="company" name="company" required defaultValue={v.company} className="input" autoComplete="organization" /></div>
        <div><label className="label" htmlFor="type">{t("Type", "قسم")}</label><select key={v.type ?? ""} id="type" name="type" defaultValue={v.type ?? "Shop"} className="input">{TYPES.map(([en, ur]) => <option key={en} value={en}>{t(en, ur)}</option>)}</select></div>
        <div><label className="label" htmlFor="plan">{t("Plan you're interested in", "پسندیدہ پلان")}</label><select key={`p-${v.plan ?? ""}`} id="plan" name="plan" defaultValue={v.plan ?? ""} className="input"><option value="">{t("One job only", "صرف ایک کام")}</option><option value="basic">{t("Basic", "بیسک")}</option><option value="standard">{t("Standard", "اسٹینڈرڈ")}</option><option value="priority">{t("Priority", "ترجیحی")}</option></select></div>
        <label className="flex min-h-11 items-center gap-2 self-end text-sm text-gray-700"><input type="checkbox" name="afterHours" defaultChecked={v.afterHours === "on"} className="size-5 accent-yellow-600" />{t("Work after closing time", "بند ہونے کے بعد کام")}</label>
      </>}
      <ContactFields v={v} noteLabel={kind === "business" ? t("What needs doing? (optional)", "کیا کام ہے؟ (اختیاری)") : t("Anything we should know? (optional)", "کوئی خاص بات؟ (اختیاری)")} notePlaceholder={kind === "business" ? t("Two new ACs, and the main breaker trips", "دو نئے اے سی لگے ہیں اور مین بریکر گرتا ہے") : t("Leak from upstairs, or you already have the tiles", "اوپر سے پانی ٹپکتا ہے، یا ٹائلیں پہلے سے موجود ہیں")} />
      <div className="sm:col-span-2"><label className="label" htmlFor="when">{t("Day and time for the free visit", "مفت وزٹ کا دن اور وقت")}</label>
        <select key={`w-${v.when ?? ""}`} id="when" name="when" required defaultValue={v.when ?? ""} className="input"><option value="" disabled>{t("Choose…", "چنیں…")}</option>{open.map((o) => <option key={`${o.date}${o.slot}`} value={`${o.date}|${o.slot}`}>{dateText(o.date, t.lang)}{t(", ", "، ")}{slotText(o.slot, t.lang)}</option>)}</select></div>
      {state.error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700 sm:col-span-2" role="alert">{state.error}</p>}
      <button disabled={pending} className="btn-primary py-3 text-base sm:col-span-2">{pending ? <Loader2 className="size-5 animate-spin" /> : <CalendarCheck className="size-5" />}{kind === "business" ? t("Book the free survey", "مفت سروے بک کریں") : t("Book the free measuring visit", "مفت ناپ کا وزٹ بک کریں")}</button>
    </form>
  );
}
