"use client";

import { useActionState } from "react";
import { CalendarDays, ClipboardCheck, Loader2 } from "lucide-react";
import { CITIES } from "@/lib/solar";
import { requestSurvey, type SurveyState } from "@/app/(site)/survey/actions";

const ROOFS = ["Flat concrete (RCC)", "Sloped / tiled", "Tin or metal sheet", "Ground mount (open land)", "Not sure"];

export function SurveyForm({ design, city, summary, planOffered }: { design?: string; city?: string; summary?: string; planOffered?: boolean }) {
  const [state, action, pending] = useActionState<SurveyState, FormData>(requestSurvey, {});
  const v = state.values ?? {};
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      {summary && <p className="rounded-xl bg-yellow-50 p-3 text-sm text-yellow-900 sm:col-span-2"><b>Your design:</b> {summary}. We'll bring it to the survey.</p>}
      <input type="hidden" name="design" value={design ?? ""} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <div><label className="label" htmlFor="name">Your name</label><input id="name" name="name" defaultValue={v.name} required className="input" autoComplete="name" /></div>
      <div><label className="label" htmlFor="phone">Mobile number</label><input id="phone" name="phone" defaultValue={v.phone} required className="input" inputMode="tel" autoComplete="tel" placeholder="0300 1234567" /></div>
      <div><label className="label" htmlFor="scity">City</label>
        <select key={`c-${v.city ?? city ?? ""}`} id="scity" name="city" required defaultValue={v.city ?? city ?? ""} className="input"><option value="" disabled>Choose…</option>{CITIES.map((c) => <option key={c.name}>{c.name}</option>)}<option>Other</option></select></div>
      <div><label className="label" htmlFor="roof">Roof type</label>
        <select key={`r-${v.roof ?? ""}`} id="roof" name="roof" defaultValue={v.roof ?? ""} className="input"><option value="">Choose…</option>{ROOFS.map((r) => <option key={r}>{r}</option>)}</select></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="address">Address for the installation</label><input id="address" name="address" defaultValue={v.address} required className="input" autoComplete="street-address" /></div>
      <div><label className="label" htmlFor="email">Email (optional, for a copy of the quote)</label><input id="email" name="email" type="email" defaultValue={v.email} className="input" autoComplete="email" /></div>
      <div><label className="label" htmlFor="date"><CalendarDays className="mr-1 inline size-3.5" />Preferred survey date (optional)</label><input id="date" name="date" type="date" defaultValue={v.date} className="input" /></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="message">Anything we should know? (optional)</label><textarea id="message" name="message" rows={3} defaultValue={v.message} className="input" placeholder="Load shedding hours, shade from trees, a second floor coming up…" /></div>
      {planOffered && <label className="flex items-start gap-2 rounded-xl border border-yellow-200 bg-yellow-50/60 p-3 text-sm text-gray-800 sm:col-span-2"><input type="checkbox" name="monthly" defaultChecked={v.monthly === "on"} className="mt-0.5 size-4 accent-yellow-600" />I'd like to pay monthly over 1 year (down payment, then 12 payments)</label>}
      {state.error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700 sm:col-span-2" role="alert">{state.error}</p>}
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <button disabled={pending} className="btn-primary">{pending ? <Loader2 className="size-4 animate-spin" /> : <ClipboardCheck className="size-4" />}Request my free site survey</button>
        <span className="text-xs text-gray-500">No charge, no obligation. We call within one working day.</span>
      </div>
    </form>
  );
}
