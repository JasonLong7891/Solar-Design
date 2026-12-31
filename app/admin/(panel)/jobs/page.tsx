import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { rs } from "@/lib/i18n";
import { STATUSES, STATUS_NAME, jobCounts, jobRef, jobTotal, listJobs, listStaff } from "@/lib/data";
import { dateText, slotText } from "@/lib/time";
import { phoneText } from "@/lib/phone";

export const metadata: Metadata = { title: "Jobs", robots: { index: false } };
const PILL: Record<string, string> = { new: "pill-info", confirmed: "pill-neutral", onway: "pill-pay", working: "pill-pay", done: "pill-ok", cancelled: "pill-bad" };

export default async function Jobs({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const sp = await searchParams;
  const [rows, counts, team] = await Promise.all([listJobs(sp.status, sp.q?.trim().slice(0, 60)), jobCounts(), listStaff()]);
  const all = Object.values(counts).reduce((a, b) => a + b, 0);
  const tab = (s: string | undefined, label: string, n: number) => <Link key={label} href={s ? `/admin/jobs?status=${s}` : "/admin/jobs"} className={`rounded-full px-3 py-1.5 text-sm font-medium ${sp.status === s ? "bg-yellow-600 text-white" : "bg-white text-gray-700 ring-1 ring-gray-200 hover:bg-yellow-50"}`}>{label} {n}</Link>;
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-[28px] font-extrabold tracking-tight">Jobs</h1>
        <form className="flex gap-2"><input name="q" defaultValue={sp.q} className="input w-64" placeholder="Name, phone, address or S-1001" aria-label="Search jobs" /><button className="btn-ghost" aria-label="Search"><Search className="size-4" /></button></form></div>
      <div className="my-5 flex flex-wrap gap-2">{tab(undefined, "All", all)}{STATUSES.map((s) => tab(s, STATUS_NAME[s], counts[s] ?? 0))}</div>
      <div className="card overflow-x-auto"><table className="w-full min-w-[860px]"><thead><tr>{["Job", "Customer", "Visit", "Technician", "Total", "Status"].map((h) => <th key={h} className="th">{h}</th>)}</tr></thead>
        <tbody>{rows.map((j) => (
          <tr key={j.id} className="hover:bg-yellow-50/50"><td className="td whitespace-normal!"><Link href={`/admin/jobs/${j.id}`} className="font-bold text-yellow-700">{jobRef(j.id)}</Link><span className="block max-w-72 text-gray-600">{j.kind === "repair" ? j.items.map((i) => i.en).join(", ") || j.note : j.kind === "business" ? `Business survey: ${String(j.details.company ?? "")}` : `${j.details.room === "kitchen" ? "Kitchen" : "Bathroom"} visit`}</span></td>
            <td className="td">{j.name}<span className="block text-gray-600"><bdi dir="ltr">{phoneText(j.phone)}</bdi></span></td><td className="td">{j.date ? <>{dateText(j.date, "en", true)}<span className="block text-gray-600">{slotText(j.slot)}</span></> : "Not set"}</td>
            <td className="td">{team.find((p) => p.id === j.techId)?.name ?? <span className="text-orange-700">Nobody yet</span>}</td><td className="td num">{jobTotal(j) ? rs(jobTotal(j)) : ""}</td><td className="td"><span className={PILL[j.status] ?? "pill-neutral"}>{STATUS_NAME[j.status]}</span></td></tr>
        ))}{rows.length === 0 && <tr><td colSpan={6} className="p-10 text-center text-sm text-mut">No jobs here.</td></tr>}</tbody></table></div>
    </>
  );
}
