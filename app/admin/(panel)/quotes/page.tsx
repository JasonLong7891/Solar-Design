import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { rs } from "@/lib/i18n";
import { listQuotes, quoteRef, quoteTotals } from "@/lib/data";
import { dateText, today } from "@/lib/time";

export const metadata: Metadata = { title: "Quotes", robots: { index: false } };
const PILL: Record<string, string> = { sent: "pill-warn", accepted: "pill-pay", finished: "pill-ok", declined: "pill-bad" };
export default async function Quotes() {
  const rows = await listQuotes();
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-[28px] font-extrabold tracking-tight">Quotes and projects</h1><Link href="/admin/quotes/new" className="btn-primary"><Plus className="size-4" />New quote</Link></div>
      <div className="card mt-5 overflow-x-auto"><table className="w-full min-w-[760px]"><thead><tr>{["Quote", "Customer", "Total", "Start", "Status"].map((h) => <th key={h} className="th">{h}</th>)}</tr></thead>
        <tbody>{rows.map((q) => <tr key={q.id} className="hover:bg-yellow-50/50"><td className="td"><Link href={`/admin/quotes/${q.id}`} className="font-bold text-yellow-700">{quoteRef(q.id)}</Link><span className="block text-gray-600" dir="auto">{q.title}</span></td><td className="td">{q.name}</td><td className="td font-bold num">{rs(quoteTotals(q).total)}</td><td className="td">{q.startOn ? `${dateText(q.startOn, "en", true)}, ${q.days} days` : "Not set"}</td><td className="td"><span className={PILL[q.status] ?? "pill-neutral"}>{q.status === "sent" && q.validUntil < today() ? "expired" : q.status}</span></td></tr>)}{!rows.length && <tr><td colSpan={5} className="p-10 text-center text-sm text-mut">No quotes yet. Write one from a measuring visit, or start a new one.</td></tr>}</tbody></table></div>
    </>
  );
}
