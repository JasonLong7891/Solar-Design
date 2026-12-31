import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, ChevronLeft, ChevronRight, FileText, MessageCircle, Plus, Wallet } from "lucide-react";
import { rs } from "@/lib/i18n";
import { STATUS_NAME, activeProjects, claimedCount, getJob, getStaff, jobRef, jobTotal, jobsOn, listQuotes, listStaff, listStock, quoteRef, quoteTotals, waitingJobs, type Job } from "@/lib/data";
import { SLOTS, addDays, dateText, isDate, slotText, today, weekday } from "@/lib/time";
import { MSG } from "@/lib/messages";
import { waLink } from "@/lib/phone";
import { origin } from "@/lib/origin";
import { Notice } from "@/components/notice";
import { assignJob } from "../actions";

export const metadata: Metadata = { title: "Schedule", robots: { index: false } };

const LOOK: Record<string, string> = { new: "border-yellow-300 bg-yellow-50", confirmed: "border-yellow-300 bg-yellow-50", onway: "border-orange-400 bg-orange-100", working: "border-orange-400 bg-orange-100", done: "border-green-200 bg-green-50" };
const KIND: Record<string, string> = { renovation: "Measuring visit", business: "Business survey" };
const what = (j: Job) => (j.kind === "repair" ? j.items.map((i) => `${i.en}${i.qty > 1 ? ` × ${i.qty}` : ""}`).join(", ") || j.note : KIND[j.kind]);

export default async function Schedule({ searchParams }: { searchParams: Promise<{ date?: string; job?: string; ok?: string; err?: string }> }) {
  const sp = await searchParams;
  const picked = sp.job ? await getJob(Number(sp.job)) : undefined;
  const date = isDate(sp.date) ? sp.date : picked?.date ?? today();
  const [team, day, waiting, projects, stockList, quotes, check, base] = await Promise.all([listStaff(true), jobsOn(date), waitingJobs(), activeProjects(), listStock(), listQuotes(), claimedCount(), origin()]);
  const placing = picked && !picked.techId ? picked : undefined;
  const assigned = picked?.techId ? await getStaff(picked.techId) : undefined;
  const low = stockList.filter((s) => s.qty < s.min), open = quotes.filter((q) => q.status === "sent" && q.validUntil >= today());
  const go = (d: string) => `/admin?date=${d}${placing ? `&job=${placing.id}` : ""}`;
  return (
    <>
      <Notice ok={sp.ok} err={sp.err} />
      {sp.ok && picked && assigned && (
        <div className="mb-5 flex flex-wrap items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 text-sm"><span className="flex-1"><b>{jobRef(picked.id)}</b> {picked.name}: {dateText(picked.date)}, {slotText(picked.slot)} with {assigned.name}</span>
          <a href={waLink(picked.phone, MSG.confirm(picked, `${assigned.name}${assigned.idNo ? ` (ID ${assigned.idNo})` : ""}`, `${base}/job/${picked.token}`))} target="_blank" rel="noreferrer" className="btn bg-green-700 py-2 text-white hover:bg-green-800"><MessageCircle className="size-4" />Send confirmation</a></div>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-[28px] font-extrabold tracking-tight">{dateText(date)}</h1>
        <div className="flex items-center gap-1"><Link href={go(addDays(date, -1))} aria-label="Previous day" className="btn-ghost px-2 py-2"><ChevronLeft className="size-4" /></Link><Link href={go(today())} className="btn-ghost py-2">Today</Link><Link href={go(addDays(date, 1))} aria-label="Next day" className="btn-ghost px-2 py-2"><ChevronRight className="size-4" /></Link></div>
        {weekday(date) === 0 && <span className="pill-neutral">Sunday, closed for bookings</span>}
      </div>
      {placing && <p className="mt-3 rounded-lg bg-yellow-50 p-3 text-sm"><b>{jobRef(placing.id)} {placing.name}</b> asked for {placing.date ? `${dateText(placing.date)}, ${slotText(placing.slot)}` : "any time"}. Choose a free box below, or <Link href="/admin" className="font-semibold text-yellow-800 underline">cancel</Link>.</p>}

      <div className="card mt-4 overflow-x-auto">
        {team.length === 0 ? <div className="p-10 text-center text-sm text-mut">Add your technicians and engineer under <Link href="/admin/settings" className="font-semibold text-yellow-700">Team & settings</Link> to see the schedule.</div> : (
          <table className="w-full min-w-[820px] table-fixed text-sm">
            <thead><tr><th className="th w-36">Team</th>{SLOTS.map((s) => <th key={s[0]} className="th text-xs! normal-case!">{s[0]}</th>)}</tr></thead>
            <tbody>{team.map((p) => {
              const project = projects.find((x) => x.techId === p.id && x.dates.includes(date));
              return (
                <tr key={p.id} className="align-top">
                  <th scope="row" className="border-b border-gray-100 px-3 py-3 text-start"><b className="block">{p.name}</b><span className="text-xs font-normal capitalize text-mut">{p.role}</span></th>
                  {SLOTS.map((_, slot) => {
                    const here = day.filter((j) => j.techId === p.id && j.slot === slot);
                    return (
                      <td key={slot} className="border-b border-s border-gray-100 p-1.5">
                        {here.map((j) => <Link key={j.id} href={`/admin/jobs/${j.id}`} className={`mb-1 block rounded-lg border p-2 hover:shadow ${LOOK[j.status] ?? "border-gray-200 bg-gray-50"}`}><span className="flex justify-between gap-2 text-xs text-gray-600"><span>{jobRef(j.id)}</span><span>{STATUS_NAME[j.status]}</span></span><b className="line-clamp-2 leading-snug">{what(j)}</b><span className="block truncate text-xs text-gray-600">{j.name}, {j.area}</span></Link>)}
                        {project && !here.length && <Link href={`/admin/quotes/${project.id}`} className="block rounded-lg border border-gray-300 bg-gray-100 p-2 text-xs text-gray-700"><b className="line-clamp-1 text-sm">{project.title}</b>day {project.dates.indexOf(date) + 1} of {project.days}</Link>}
                        {placing && !here.length && !project && <form action={assignJob}><input type="hidden" name="id" value={placing.id} /><input type="hidden" name="techId" value={p.id} /><input type="hidden" name="date" value={date} /><input type="hidden" name="slot" value={slot} />
                          <button className={`w-full cursor-pointer rounded-lg border-2 border-dashed p-3 text-xs font-semibold ${placing.date === date && placing.slot === slot ? "border-yellow-500 bg-yellow-50 text-yellow-800" : "border-gray-300 text-gray-600 hover:border-yellow-400"}`}>{placing.date === date && placing.slot === slot ? "Give it here (time asked for)" : "Give it here"}</button></form>}
                      </td>
                    );
                  })}
                </tr>
              );
            })}</tbody>
          </table>
        )}
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
        <section><h2 className="text-lg font-bold">Waiting for a technician <span className="text-mut">{waiting.length}</span></h2>
          <div className="mt-3 space-y-2">{waiting.length === 0 && <p className="card p-6 text-sm text-mut">Every booking has been given to someone.</p>}
            {waiting.map((j) => <div key={j.id} className={`card flex flex-wrap items-center gap-3 p-4 ${placing?.id === j.id ? "ring-2 ring-yellow-400" : ""}`}><div className="min-w-52 flex-1 text-sm"><Link href={`/admin/jobs/${j.id}`} className="font-bold hover:text-yellow-700">{jobRef(j.id)} · {what(j)}</Link><p className="text-gray-600">{j.name}, {j.area}{j.date ? ` · ${dateText(j.date, "en", true)}, ${slotText(j.slot)}` : ""}</p></div>{jobTotal(j) > 0 && <b className="num">{rs(jobTotal(j))}</b>}<Link href={`/admin?date=${j.date ?? date}&job=${j.id}`} className="btn-primary py-2">Give to someone</Link></div>)}
          </div></section>
        <section><h2 className="text-lg font-bold">To do</h2>
          <ul className="card mt-3 divide-y divide-gray-100 text-sm">
            {check > 0 && <li className="p-4"><Link href="/admin/payments" className="flex gap-2 font-semibold hover:text-yellow-700"><Wallet className="size-4 text-orange-600" />Check {check} payment{check > 1 ? "s" : ""} from customers</Link></li>}
            {open.slice(0, 5).map((q) => <li key={q.id} className="p-4"><Link href={`/admin/quotes/${q.id}`} className="flex gap-2 font-semibold hover:text-yellow-700"><FileText className="size-4 text-yellow-600" />{quoteRef(q.id)} {q.name}: waiting for an answer</Link><p className="ps-6 text-gray-600">{q.title}, {rs(quoteTotals(q).total)}, valid until {dateText(q.validUntil, "en", true)}</p></li>)}
            {low.slice(0, 6).map((s) => <li key={s.id} className="p-4"><Link href="/admin/stock" className="flex gap-2 font-semibold hover:text-yellow-700"><AlertTriangle className="size-4 text-amber-600" />Buy {s.name}: {s.qty} left, minimum {s.min}</Link></li>)}
            {!check && !open.length && !low.length && <li className="p-6 text-mut">Nothing waiting.</li>}
          </ul>
          <Link href="/admin/quotes/new" className="btn-ghost mt-3 w-full"><Plus className="size-4" />New quote</Link></section>
      </div>
    </>
  );
}
