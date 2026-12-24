import type { Metadata } from "next";
import Link from "next/link";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ExternalLink, Phone } from "lucide-react";
import { rs } from "@/lib/solar";
import { STATUSES, listRequests, requestCounts, updateRequest } from "@/lib/data";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Survey requests", robots: { index: false } };

const PILL: Record<string, string> = { new: "pill-info", contacted: "pill-neutral", surveyed: "pill-warn", quoted: "pill-pay", installed: "pill-ok", cancelled: "pill-bad" };

async function save(form: FormData) {
  "use server";
  await requireAdmin();
  const id = Number(form.get("id"));
  if (Number.isInteger(id)) await updateRequest(id, { status: String(form.get("status") ?? ""), notes: String(form.get("notes") ?? "") });
  revalidatePath("/admin");
  const filter = String(form.get("filter") ?? "");
  redirect(`/admin?saved=${id}${filter ? `&status=${filter}` : ""}`);
}

const VERDICT: Record<string, [string, string]> = { yes: ["pill-ok", "Roof check: fits"], changes: ["pill-warn", "Roof check: needs changes"], no: ["pill-bad", "Roof check: doesn't fit"] };

/** The extra details a request carries: roof check, structure, site, monthly plan, company figures. */
function Facts({ details: d }: { details: Record<string, unknown> }) {
  const site = (d.site ?? {}) as Record<string, unknown>;
  const facts: string[] = [];
  if (typeof site.roof === "string") facts.push(`${site.roof} roof${site.roofSqft ? `, ${site.roofSqft} sq ft` : ""}${site.floors ? `, ${site.floors} storeys` : ""}`);
  if (site.shade && site.shade !== "none") facts.push(`${site.shade === "some" ? "some" : "heavy"} shade`);
  if (site.roofInUse) facts.push("roof in use");
  if (site.floodRisk) facts.push("flood risk");
  if (site.phase && site.phase !== "unknown") facts.push(`${site.phase} phase`);
  if (site.sanctionedKw) facts.push(`sanctioned ${site.sanctionedKw} kW`);
  if (typeof d.mount === "string") facts.push(`${d.mount} structure`);
  if (d.sanctionedKw) facts.push(`sanctioned ${d.sanctionedKw} kW`);
  if (d.monthlyUnits) facts.push(`${Number(d.monthlyUnits).toLocaleString("en-PK")} units a month`);
  const verdict = typeof d.siteCheck === "string" ? VERDICT[d.siteCheck] : undefined;
  return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
      {verdict && <span className={verdict[0]}>{verdict[1]}</span>}
      {d.monthly === true && <span className="pill-pay">Wants monthly plan{typeof d.plan === "object" && d.plan && "monthly" in d.plan ? `: ${rs(Number((d.plan as { monthly: number }).monthly))}/month` : typeof d.plan === "number" ? `: ${rs(d.plan)}/month` : ""}</span>}
      {facts.length > 0 && <span className="text-mut">{facts.join(" · ")}</span>}
      {typeof site.lat === "number" && typeof site.lng === "number" && <a href={`https://www.google.com/maps?q=${site.lat},${site.lng}`} target="_blank" rel="noreferrer" className="font-semibold text-yellow-700">Map</a>}
    </div>
  );
}

export default async function Requests({ searchParams }: { searchParams: Promise<{ status?: string; saved?: string }> }) {
  const sp = await searchParams;
  const [rows, counts] = await Promise.all([listRequests(sp.status), requestCounts()]);
  const all = Object.values(counts).reduce((a, b) => a + b, 0);
  const tab = (st: string | undefined, label: string, n: number) => (
    <Link key={label} href={st ? `/admin?status=${st}` : "/admin"} className={`rounded-full px-3 py-1.5 text-sm font-medium ${sp.status === st ? "bg-yellow-500 text-white" : "bg-white text-gray-700 ring-1 ring-gray-200 hover:bg-yellow-50"}`}>{label} <span className="opacity-70">{n}</span></Link>
  );
  return (
    <>
      <h1 className="text-[28px] font-extrabold tracking-tight">Survey requests</h1>
      <p className="text-sm text-mut">Customers who booked a free site survey, with the design and estimate they saw.</p>
      {sp.saved && <p role="status" className="mt-4 rounded-lg bg-green-50 p-3 text-sm font-semibold text-green-800">✓ Request SOL-{sp.saved.padStart(5, "0")} saved</p>}
      <div className="my-5 flex flex-wrap gap-2">
        {tab(undefined, "All", all)}
        {STATUSES.map((st) => tab(st, st[0].toUpperCase() + st.slice(1), counts[st] ?? 0))}
      </div>
      {rows.length === 0 ? <div className="card p-10 text-center text-sm text-mut">No requests yet. They appear here when customers book a site survey.</div> : (
        <div className="space-y-3">
          {rows.map((r) => (
            <div key={r.id} className="card p-4">
              <div className="flex flex-col items-start sm:flex-row sm:items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-mut">SOL-{String(r.id).padStart(5, "0")} · {r.createdAt.toLocaleString("en-PK", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Karachi" })}</p>
                  <p className="mt-0.5 text-base font-bold">{r.kind === "industrial" && typeof r.details.company === "string" ? `${r.details.company} · ` : ""}{r.name} <span className={PILL[r.status] ?? "pill-neutral"}>{r.status}</span>{r.kind === "industrial" && <span className="pill-pay ml-1">Industrial</span>}</p>
                  <p className="text-sm text-gray-600"><a href={`tel:${r.phone}`} className="inline-flex items-center gap-1 font-medium text-yellow-700"><Phone className="size-3.5" />{r.phone}</a>{r.email ? ` · ${r.email}` : ""} · {r.city}</p>
                  <p className="text-sm text-gray-600">{[r.address, r.roofType, r.preferredDate && `survey on ${r.preferredDate}`].filter(Boolean).join(" · ")}</p>
                  {r.message && <p className="mt-1 max-w-2xl text-sm italic text-gray-600">"{r.message}"</p>}
                  <Facts details={r.details} />
                </div>
                <div className="shrink-0 sm:text-right">
                  {r.systemKw ? <p className="text-lg font-extrabold">{r.systemKw} kW <span className="text-sm font-semibold text-mut">{r.systemType}</span></p> : <p className="text-sm text-mut">No design attached</p>}
                  {r.batteryKwh && r.batteryKwh !== "0" && <p className="text-sm text-gray-600">{r.batteryKwh} kWh battery</p>}
                  {r.estimate > 0 && <p className="text-sm font-semibold">{rs(r.estimate)}</p>}
                  {r.design && <a href={`/quote?d=${r.design}`} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-yellow-700">Open their quote<ExternalLink className="size-3" /></a>}
                </div>
              </div>
              <form action={save} className="mt-3 flex flex-wrap items-end gap-2 border-t border-gray-100 pt-3">
                <input type="hidden" name="id" value={r.id} /><input type="hidden" name="filter" value={sp.status ?? ""} />
                <div><label className="label" htmlFor={`st-${r.id}`}>Status</label>
                  <select id={`st-${r.id}`} name="status" defaultValue={r.status} className="input py-2">{STATUSES.map((st) => <option key={st}>{st}</option>)}</select></div>
                <div className="min-w-60 flex-1"><label className="label" htmlFor={`n-${r.id}`}>Notes</label><input id={`n-${r.id}`} name="notes" defaultValue={r.notes} className="input py-2" placeholder="Call notes, survey findings, final price…" /></div>
                <button className="btn-primary py-2">Save</button>
              </form>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
