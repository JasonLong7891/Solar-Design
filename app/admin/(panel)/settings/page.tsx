import type { Metadata } from "next";
import { getBusiness, listStaff } from "@/lib/data";
import type { Business } from "@/lib/business";
import { phoneText } from "@/lib/phone";
import { Notice } from "@/components/notice";
import { savePerson, saveSettings } from "@/app/admin/actions";

export const metadata: Metadata = { title: "Team and settings", robots: { index: false } };
type F = [keyof Business, string, string?];
const GROUPS: [string, string, F[]][] = [
  ["Contact", "Shown in the header and footer. Bookings are sent to the WhatsApp number.", [["whatsapp", "WhatsApp number", "0300 1234567"], ["phone", "Phone for calls", "0300 1234567"], ["address", "Office address"]]],
  ["JazzCash", "Leave the number blank to hide JazzCash.", [["jazzcash", "JazzCash number"], ["jazzcashName", "Account name"]]],
  ["Easypaisa", "Leave the number blank to hide Easypaisa.", [["easypaisa", "Easypaisa number"], ["easypaisaName", "Account name"]]],
  ["Bank or Raast", "Leave the IBAN blank to hide bank payments.", [["iban", "IBAN"], ["bankTitle", "Account title"], ["bankName", "Bank"]]],
  ["Licence, tax and guarantee", "Shown at the bottom of every page once filled in.", [["licence", "Electrical contractor licence"], ["ntn", "NTN"], ["repairWarrantyMonths", "Guarantee on repairs, months"], ["projectWarrantyMonths", "Guarantee on kitchens and bathrooms, months"]]],
];
export default async function Settings({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  const [b, team, sp] = await Promise.all([getBusiness(), listStaff(), searchParams]);
  const show = (k: keyof Business) => ((k === "phone" || k === "whatsapp") && b[k] ? phoneText(String(b[k])) : String(b[k]));
  return (
    <>
      <Notice ok={sp.ok} err={sp.err} />
      <h1 className="text-[28px] font-extrabold tracking-tight">Team and settings</h1>
      <section className="card mt-5 p-5"><h2 className="font-bold">Team</h2><p className="text-sm text-mut">Technicians open <b>/tech</b> on their phone and sign in with their PIN. How many visits customers can book at one time follows the number of technicians here.</p>
        <div className="mt-4 space-y-3">{[...team, undefined].map((p) => (
          <form key={p ? `${p.id}-${p.name}-${p.active}` : `new-${team.length}`} action={savePerson} className="grid items-end gap-2 border-t border-gray-100 pt-3 sm:grid-cols-3 lg:grid-cols-[1.4fr_1fr_1.2fr_1fr_1fr_auto]">
            <input type="hidden" name="id" value={p?.id ?? ""} />
            <label className="block"><span className="label">Name</span><input name="name" required defaultValue={p?.name} className="input" /></label>
            <label className="block"><span className="label">Role</span><select name="role" defaultValue={p?.role ?? "technician"} className="input"><option value="technician">Technician</option><option value="engineer">Engineer</option></select></label>
            <label className="block"><span className="label">Mobile</span><input name="phone" defaultValue={p?.phone ? phoneText(p.phone) : ""} className="input" inputMode="tel" /></label>
            <label className="block"><span className="label">ID card number</span><input name="idNo" defaultValue={p?.idNo} className="input" /></label>
            <label className="block"><span className="label">{p ? "New PIN" : "PIN"}</span><input name="pin" type="password" inputMode="numeric" autoComplete="new-password" className="input" placeholder={p ? "Unchanged" : "4 to 8 digits"} /></label>
            <span className="flex items-center gap-3 pb-1">{p && <label className="flex items-center gap-1.5 text-sm"><input type="checkbox" name="active" defaultChecked={p.active} className="size-4 accent-yellow-600" />Working</label>}<button className={p ? "btn-ghost" : "btn-primary"}>{p ? "Save" : "Add"}</button></span>
          </form>))}</div></section>
      <form action={saveSettings} className="mt-5 space-y-5">
        {GROUPS.map(([g, hint, fields]) => <section key={g} className="card p-5"><h2 className="font-bold">{g}</h2><p className="text-sm text-mut">{hint}</p><div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{fields.map(([k, label, ph]) => <div key={k}><label className="label" htmlFor={k}>{label}</label><input id={k} name={k} defaultValue={show(k)} placeholder={ph} className="input" /></div>)}</div></section>)}
        <button className="btn-primary">Save settings</button>
      </form>
    </>
  );
}
