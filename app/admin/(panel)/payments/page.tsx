import type { Metadata } from "next";
import Link from "next/link";
import { rs } from "@/lib/i18n";
import { jobRef, listPayments, quoteRef } from "@/lib/data";
import { methodName } from "@/lib/business";
import { Notice } from "@/components/notice";
import { checkPayment } from "@/app/admin/actions";

export const metadata: Metadata = { title: "Payments", robots: { index: false } };
export default async function Payments({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  const [rows, sp] = await Promise.all([listPayments(), searchParams]);
  const month = new Date(Date.now() + 5 * 3600_000).toISOString().slice(0, 7);
  const inMonth = rows.filter((p) => p.status === "received" && new Date(p.createdAt.getTime() + 5 * 3600_000).toISOString().startsWith(month));
  return (
    <>
      <Notice ok={sp.ok} err={sp.err} />
      <h1 className="text-[28px] font-extrabold tracking-tight">Payments</h1>
      <p className="text-sm text-mut">Look for the transaction ID in your JazzCash, Easypaisa or bank app before you confirm. Received this month: <b className="text-ink">{rs(inMonth.reduce((a, p) => a + p.amount, 0))}</b></p>
      <div className="card mt-5 overflow-x-auto"><table className="w-full min-w-[760px]"><thead><tr>{["Date", "For", "From", "How", "Transaction ID", "Amount", ""].map((h, i) => <th key={i} className="th">{h || <span className="sr-only">Action</span>}</th>)}</tr></thead>
        <tbody>{rows.map((p) => <tr key={p.id} className={p.status === "claimed" ? "bg-orange-50/60" : ""}>
          <td className="td">{p.createdAt.toLocaleDateString("en-GB", { timeZone: "Asia/Karachi" })}</td><td className="td">{p.quoteId ? <Link href={`/admin/quotes/${p.quoteId}`} className="font-semibold text-yellow-700">{quoteRef(p.quoteId)}{p.stage != null ? `, stage ${p.stage + 1}` : ""}</Link> : p.jobId ? <Link href={`/admin/jobs/${p.jobId}`} className="font-semibold text-yellow-700">{jobRef(p.jobId)}</Link> : ""}</td>
          <td className="td">{p.by}</td><td className="td">{methodName(p.method)}</td><td className="td font-mono text-xs">{p.txn}</td><td className="td font-bold num">{rs(p.amount)}</td>
          <td className="td">{p.status === "claimed" ? <form action={checkPayment} className="flex gap-2"><input type="hidden" name="id" value={p.id} /><button name="answer" value="yes" className="btn-primary py-1.5">Received</button><button name="answer" value="no" className="btn-ghost py-1.5">Not received</button></form> : <span className={p.status === "received" ? "pill-ok" : "pill-bad"}>{p.status === "received" ? "Received" : "Not received"}</span>}</td></tr>)}
          {!rows.length && <tr><td colSpan={7} className="p-10 text-center text-sm text-mut">No payments yet.</td></tr>}</tbody></table></div>
    </>
  );
}
