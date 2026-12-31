import { rs } from "@/lib/i18n";
import { METHODS, methodName } from "@/lib/business";
import type { Payment } from "@/lib/data";
import { recordPayment } from "@/app/admin/actions";

/** Payments on a job or quote, and the form to record one the office received. */
export function OfficePayments({ pays, due, jobId, quoteId, stage, stageNames }: { pays: Payment[]; due: number; jobId?: number; quoteId?: number; stage?: number; stageNames?: string[] }) {
  return (
    <div>
      <ul className="divide-y divide-gray-100 text-sm">{pays.map((p) => <li key={p.id} className="flex items-center justify-between gap-3 py-2"><span>{methodName(p.method)}{p.stage != null && stageNames?.[p.stage] ? `, ${stageNames[p.stage]}` : ""}{p.txn && <span className="text-mut"> · {p.txn}</span>}<span className="block text-xs text-mut">{p.createdAt.toLocaleDateString("en-GB", { timeZone: "Asia/Karachi" })} · {p.by} · {p.status === "claimed" ? "not checked yet" : p.status}</span></span><b className={`num ${p.status === "rejected" ? "text-gray-400 line-through" : ""}`}>{rs(p.amount)}</b></li>)}{!pays.length && <li className="py-2 text-mut">No payments yet.</li>}</ul>
      <form action={recordPayment} className="mt-3 grid grid-cols-2 gap-2 border-t border-gray-100 pt-3">
        <input type="hidden" name="jobId" value={jobId ?? ""} /><input type="hidden" name="quoteId" value={quoteId ?? ""} />{stage !== undefined && <input type="hidden" name="stage" value={stage} />}
        <div><label className="label" htmlFor="amount">Amount, Rs</label><input id="amount" name="amount" inputMode="numeric" defaultValue={due > 0 ? due : ""} className="input" /></div>
        <div><label className="label" htmlFor="method">Paid by</label><select id="method" name="method" className="input">{METHODS.map((m) => <option key={m.id} value={m.id}>{m.en}</option>)}</select></div>
        <div className="col-span-2"><label className="label" htmlFor="txn">Transaction ID or receipt number (optional)</label><input id="txn" name="txn" className="input" /></div>
        <button className="btn-ghost col-span-2">Record a payment received</button>
      </form>
    </div>
  );
}
