"use client";

import { useActionState } from "react";
import { Factory, Loader2 } from "lucide-react";
import { CITIES } from "@/lib/solar";
import { requestIndustrial, type IndustrialState } from "@/app/(site)/industrial/actions";

const SITES = ["Factory or mill roof", "Warehouse or shed", "Open land", "School, hospital or office", "Farm or tube wells", "Cold storage", "Other"];

export function IndustrialForm() {
  const [state, action, pending] = useActionState<IndustrialState, FormData>(requestIndustrial, {});
  const v = state.values ?? {};
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <div><label className="label" htmlFor="company">Company or organisation</label><input id="company" name="company" defaultValue={v.company} required className="input" autoComplete="organization" /></div>
      <div><label className="label" htmlFor="iname">Contact name</label><input id="iname" name="name" defaultValue={v.name} required className="input" autoComplete="name" /></div>
      <div><label className="label" htmlFor="iphone">Phone</label><input id="iphone" name="phone" defaultValue={v.phone} required className="input" inputMode="tel" autoComplete="tel" placeholder="0300 1234567" /></div>
      <div><label className="label" htmlFor="iemail">Email (optional)</label><input id="iemail" name="email" type="email" defaultValue={v.email} className="input" autoComplete="email" /></div>
      <div><label className="label" htmlFor="icity">City</label><select key={`c-${v.city ?? ""}`} id="icity" name="city" required defaultValue={v.city ?? ""} className="input"><option value="" disabled>Choose…</option>{CITIES.map((c) => <option key={c.name}>{c.name}</option>)}<option>Other</option></select></div>
      <div><label className="label" htmlFor="isite">Site</label><select key={`s-${v.site ?? ""}`} id="isite" name="site" defaultValue={v.site ?? ""} className="input"><option value="">Choose…</option>{SITES.map((t) => <option key={t}>{t}</option>)}</select></div>
      <div><label className="label" htmlFor="ikw">Capacity you need (kW, 25 to 1,000)</label><input id="ikw" name="kw" defaultValue={v.kw} required inputMode="numeric" className="input" placeholder="e.g. 250" /></div>
      <div><label className="label" htmlFor="isanc">Sanctioned load (kW)</label><input id="isanc" name="sanctioned" defaultValue={v.sanctioned} inputMode="numeric" className="input" placeholder="on your bill" /></div>
      <div><label className="label" htmlFor="iunits">Average units a month</label><input id="iunits" name="units" defaultValue={v.units} inputMode="numeric" className="input" placeholder="from your bills" /></div>
      <div><label className="label" htmlFor="iaddr">Site address</label><input id="iaddr" name="address" defaultValue={v.address} className="input" /></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="imsg">Anything else? (optional)</label><textarea id="imsg" name="message" rows={3} defaultValue={v.message} className="input" placeholder="Working hours, generator use, roof material, battery backup needs…" /></div>
      <label className="flex items-start gap-2 text-sm text-gray-700 sm:col-span-2"><input type="checkbox" name="monthly" defaultChecked={v.monthly === "on"} className="mt-0.5 size-4 accent-yellow-600" />We're interested in paying monthly over 1 year</label>
      {state.error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700 sm:col-span-2" role="alert">{state.error}</p>}
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <button disabled={pending} className="btn-primary">{pending ? <Loader2 className="size-4 animate-spin" /> : <Factory className="size-4" />}Request a site assessment</button>
        <span className="text-xs text-gray-500">An engineer calls within one working day.</span>
      </div>
    </form>
  );
}
