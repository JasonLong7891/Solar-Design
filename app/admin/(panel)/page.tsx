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
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-mut">SOL-{String(r.id).padStart(5, "0")} · {r.createdAt.toLocaleString("en-PK", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Karachi" })}</p>
                  <p className="mt-0.5 text-base font-bold">{r.name} <span className={PILL[r.status] ?? "pill-neutral"}>{r.status}</span></p>
                  <p className="text-sm text-gray-600"><a href={`tel:${r.phone}`} className="inline-flex items-center gap-1 font-medium text-yellow-700"><Phone className="size-3.5" />{r.phone}</a>{r.email ? ` · ${r.email}` : ""} · {r.city}</p>
                  <p className="text-sm text-gray-600">{r.address}{r.roofType ? ` · ${r.roofType}` : ""}{r.preferredDate ? ` · survey on ${r.preferredDate}` : ""}</p>
                  {r.message && <p className="mt-1 max-w-2xl text-sm italic text-gray-600">"{r.message}"</p>}
                </div>
                <div className="text-right">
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
