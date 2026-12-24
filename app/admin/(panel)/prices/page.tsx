import type { Metadata } from "next";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { DEFAULT_DESIGN, DEFAULT_RATES, MOUNT_NAME, quote, rs, type MountType, type SolarRates, type SystemType } from "@/lib/solar";
import { getRates, saveRates } from "@/lib/data";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Prices", robots: { index: false } };

const TYPES: SystemType[] = ["on-grid", "hybrid", "off-grid"];
const MOUNTS: MountType[] = ["flat", "raised", "tin", "sloped", "ground"];
type NumKey = { [K in keyof SolarRates]: SolarRates[K] extends number ? K : never }[keyof SolarRates];
const PLAN: [NumKey, string, string][] = [
  ["interestRatePct", "Interest rate, % a year", "The current standard rate, e.g. the SBP policy rate"],
  ["downPaymentPct", "Down payment, %", ""],
  ["installmentMinKw", "Monthly plan from (kW)", "Systems this size and up can pay monthly over 12 months"],
];
const FIELDS: [NumKey, string, string][] = [
  ["panelPerWatt", "Solar panels, Rs per watt", "Tier-1 N-type, e.g. 45 means a 585 W panel costs Rs 26,325"],
  ["batteryPerKwh", "Lithium battery, Rs per kWh", ""],
  ["batteryModuleKwh", "Battery module size, kWh", "Quotes use whole modules of this size"],
  ["cablesPerKw", "Cables, breakers, surge protection and earthing, Rs per kW", ""],
  ["labourPerKw", "Installation labour, Rs per kW", ""],
  ["transport", "Transport to site, Rs", ""],
  ["netBilling", "Net billing paperwork and meter, Rs", "On-grid and hybrid only"],
  ["nepraFeePerKwAbove25", "NEPRA fee for systems above 25 kW, Rs per kW", "No fee up to 25 kW"],
  ["industrialOtherPerKw", "Industrial (25 kW-1 MW): everything except panels, Rs per kW", "Inverters, structure, cabling, protection, labour and engineering"],
];

async function save(form: FormData) {
  "use server";
  await requireAdmin();
  const num = (k: string) => { const v = Number(String(form.get(k) ?? "").replace(/,/g, "")); return Number.isFinite(v) ? v : NaN; };
  const per = (prefix: string) => Object.fromEntries(TYPES.map((t) => [t, num(`${prefix}-${t}`)])) as Record<SystemType, number>;
  if (form.get("reset")) await saveRates(DEFAULT_RATES);
  else await saveRates({
    updated: String(form.get("updated") ?? ""),
    ...Object.fromEntries([...FIELDS, ...PLAN].map(([k]) => [k, num(k)])),
    inverterBase: per("invBase"), inverterPerKw: per("invKw"),
    structure: Object.fromEntries(MOUNTS.map((m) => [m, num(`mount-${m}`)])) as Record<MountType, number>,
  } as SolarRates);
  revalidatePath("/", "layout");
  redirect("/admin/prices?saved=1");
}

export default async function Prices({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { saved } = await searchParams;
  const r = await getRates();
  const sample = (type: SystemType) => quote({ ...DEFAULT_DESIGN, type }, r).total;
  return (
    <>
      <h1 className="text-[28px] font-extrabold tracking-tight">Prices</h1>
      <p className="text-sm text-mut">The market prices every quote on the site is built from. Change them when the market moves.</p>
      {saved && <p role="status" className="mt-4 rounded-lg bg-green-50 p-3 text-sm font-semibold text-green-800">✓ Prices saved. New quotes use them straight away.</p>}
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {TYPES.map((t) => <div key={t} className="card p-4"><p className="text-xs text-mut">Family home example, {t}</p><p className="text-xl font-extrabold">{rs(sample(t))}</p></div>)}
      </div>
      <form action={save} className="card mt-5 space-y-5 p-5">
        <div className="max-w-xs"><label className="label" htmlFor="updated">Prices as of (shown on quotes)</label><input id="updated" name="updated" defaultValue={r.updated} className="input" /></div>
        <div>
          <p className="text-sm font-semibold">Monthly payments (12 months)</p>
          <div className="mt-2 grid gap-4 sm:grid-cols-3">
            {PLAN.map(([k, label, hint]) => (
              <div key={k}><label className="label" htmlFor={k}>{label}</label><input id={k} name={k} inputMode="decimal" defaultValue={String(r[k])} className="input" />{hint && <p className="mt-1 text-xs text-mut">{hint}</p>}</div>
            ))}
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {FIELDS.map(([k, label, hint]) => (
            <div key={k}><label className="label" htmlFor={k}>{label}</label><input id={k} name={k} inputMode="decimal" defaultValue={String(r[k])} className="input" />{hint && <p className="mt-1 text-xs text-mut">{hint}</p>}</div>
          ))}
        </div>
        <div>
          <p className="text-sm font-semibold">Inverters: price = base + (Rs per kW x size)</p>
          <div className="mt-2 overflow-x-auto"><table className="w-full max-w-xl text-sm">
            <thead><tr><th className="th">Type</th><th className="th">Base, Rs</th><th className="th">Rs per kW</th><th className="th">10 kW costs</th></tr></thead>
            <tbody>{TYPES.map((t) => (
              <tr key={t}><td className="td font-medium">{t}</td>
                <td className="td"><input name={`invBase-${t}`} inputMode="decimal" defaultValue={r.inverterBase[t]} className="input py-1.5" aria-label={`${t} inverter base price`} /></td>
                <td className="td"><input name={`invKw-${t}`} inputMode="decimal" defaultValue={r.inverterPerKw[t]} className="input py-1.5" aria-label={`${t} inverter price per kW`} /></td>
                <td className="td text-mut">{rs(r.inverterBase[t] + 10 * r.inverterPerKw[t])}</td></tr>
            ))}</tbody>
          </table></div>
        </div>
        <div>
          <p className="text-sm font-semibold">Mounting structure, Rs per panel</p>
          <p className="text-xs text-mut">The roof check picks the structure; quotes use its price.</p>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            {MOUNTS.map((m) => <div key={m}><label className="label" htmlFor={`mount-${m}`}>{MOUNT_NAME[m]}</label><input id={`mount-${m}`} name={`mount-${m}`} inputMode="decimal" defaultValue={r.structure[m]} className="input" /></div>)}
          </div>
        </div>
        <div className="flex flex-wrap gap-3 border-t border-gray-100 pt-4">
          <button className="btn-primary">Save prices</button>
          <button name="reset" value="1" className="btn-ghost">Reset to December 2026 defaults</button>
        </div>
      </form>
    </>
  );
}
