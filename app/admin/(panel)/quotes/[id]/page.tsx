import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Circle, ExternalLink, MessageCircle } from "lucide-react";
import { rs } from "@/lib/i18n";
import { getQuote, jobRef, listStaff, paid, quotePayments, quoteRef, quoteTotals } from "@/lib/data";
import { STAGES } from "@/lib/renovate";
import { MSG } from "@/lib/messages";
import { phoneText, waLink } from "@/lib/phone";
import { origin } from "@/lib/origin";
import { dateText } from "@/lib/time";
import { asLang } from "@/lib/i18n";
import { Notice } from "@/components/notice";
import { OfficePayments } from "@/components/office-payments";
import { QuoteEditor } from "@/components/quote-editor";
import { updateProject } from "@/app/admin/actions";

export const metadata: Metadata = { title: "Quote", robots: { index: false } };

export default async function QuoteDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; err?: string }> }) {
  const [{ id }, sp, base] = await Promise.all([params, searchParams, origin()]);
  const q = await getQuote(Number(id));
  if (!q) notFound();
  const [team, pays] = await Promise.all([listStaff(true), quotePayments(q.id)]);
  const sum = quoteTotals(q), link = `${base}/quote/${q.token}`, l = asLang(q.lang);
  const names = q.stagePct.map((_, i) => STAGES[i]?.en ?? `Stage ${i + 1}`);
  const st = q.stagePct.map((_, i) => { const p = paid(pays, i); return { paid: p.received, checking: p.claimed, due: Math.max(0, sum.stages[i] - p.received - p.claimed) }; });
  const now = st.findIndex((s, i) => i < q.stagesDone && s.due > 0), last = q.stagesDone - 1;
  const msg = q.status === "sent" ? MSG.quote(q, sum.total, link) : now >= 0 ? MSG.stage(q, l === "ur" ? STAGES[now]?.ur ?? names[now] : names[now], st[now].due, link) : "";
  return (
    <>
      <Notice ok={sp.ok} err={sp.err} />
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div><p className="text-sm text-mut">{quoteRef(q.id)}{q.jobId && <> · from <Link href={`/admin/jobs/${q.jobId}`} className="font-semibold text-yellow-700">{jobRef(q.jobId)}</Link></>} · {q.status}{q.signedAt && <> by <bdi>{q.signName}</bdi></>}{q.signedAt && ` on ${q.signedAt.toLocaleDateString("en-GB", { timeZone: "Asia/Karachi" })}`}</p><h1 className="text-[28px] font-extrabold tracking-tight" dir="auto">{q.title}</h1><p className="text-sm"><bdi>{q.name}</bdi>, <bdi dir="ltr">{phoneText(q.phone)}</bdi></p></div>
        <div className="flex flex-wrap gap-2">{msg && <a href={waLink(q.phone, msg)} target="_blank" rel="noreferrer" className="btn bg-green-700 text-white hover:bg-green-800"><MessageCircle className="size-4" />{q.status === "sent" ? "Send the quote" : `Ask for ${names[now].toLowerCase()} payment`}</a>}<a href={link} target="_blank" className="btn-ghost"><ExternalLink className="size-4" />Customer&apos;s page</a></div>
      </div>
      {q.status === "sent" ? (
        <><QuoteEditor key={String(q.validUntil) + sum.total} draft={q} team={team} /><form action={updateProject} className="mt-4"><input type="hidden" name="id" value={q.id} /><button name="act" value="decline" className="btn-ghost">Close this quote (customer said no)</button></form></>
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[1.5fr_1fr]">
          <div className="space-y-5">
            {q.status !== "declined" && <section className="card p-5"><h2 className="font-bold">Stages</h2>
              <ol className="mt-2 divide-y divide-gray-100 text-sm">{q.stagePct.map((p, i) => <li key={i} className="flex items-center gap-3 py-3">{st[i].paid >= sum.stages[i] ? <CheckCircle2 className="size-5 text-green-600" /> : <Circle className={`size-5 ${i < q.stagesDone ? "text-orange-500" : "text-gray-300"}`} />}<span className="flex-1"><b>{names[i]}</b> <span className="text-mut">{p}%</span><span className="block text-gray-600">{st[i].paid >= sum.stages[i] ? "Paid" : st[i].checking ? `${rs(st[i].checking)} to check` : i < q.stagesDone ? "Customer can pay now" : "Not finished yet"}</span></span><b className="num">{rs(sum.stages[i])}</b></li>)}</ol>
              {q.status === "accepted" && <form action={updateProject} className="mt-3 border-t border-gray-100 pt-4"><input type="hidden" name="id" value={q.id} />
                {q.stagesDone < q.stagePct.length ? <><button name="act" value="stage" className="btn-primary">Finished: {names[last + 1].toLowerCase()}</button><p className="mt-2 text-sm text-mut">Opens the {q.stagePct[last + 1]}% payment on the customer&apos;s page.</p>{st[last].due > 0 && <p className="mt-1 text-sm font-semibold text-orange-700">{names[last]} is not paid yet: {rs(st[last].due)}.</p>}</> : <button name="act" value="finish" className="btn-primary">Project finished</button>}</form>}
            </section>}
            <section className="card p-5"><h2 className="font-bold">What was agreed</h2><ul className="mt-2 divide-y divide-gray-100 text-sm">{q.lines.map((x, i) => <li key={i} className="flex justify-between gap-3 py-2"><span dir="auto">{x.name}{x.qty > 1 && ` × ${x.qty}`}</span><b className="num">{rs(x.qty * x.price)}</b></li>)}{q.picked.map((i) => q.options[i] && <li key={`o${i}`} className="flex justify-between gap-3 py-2"><span dir="auto">{q.options[i].name} <span className="pill-info">added by customer</span></span><b className="num">{rs(q.options[i].price)}</b></li>)}{sum.tax > 0 && <li className="flex justify-between py-2"><span>Sales tax, {q.taxPct}%</span><b className="num">{rs(sum.tax)}</b></li>}</ul><p className="flex justify-between border-t border-dashed border-gray-200 pt-2 font-bold"><span>Total</span><span className="num">{rs(sum.total)}</span></p></section>
          </div>
          <div className="space-y-5">
            {q.status === "accepted" && <form action={updateProject} className="card space-y-3 p-5"><h2 className="font-bold">Dates</h2><input type="hidden" name="id" value={q.id} /><p className="text-sm text-mut">{q.startOn ? `Starts ${dateText(q.startOn)}. The schedule keeps this person busy for ${q.days} working days.` : "No start date yet."}</p>
              <div className="grid grid-cols-2 gap-2"><div><label className="label" htmlFor="startOn">Start</label><input id="startOn" type="date" name="startOn" defaultValue={q.startOn ?? ""} className="input px-2" /></div><div><label className="label" htmlFor="days">Working days</label><input id="days" name="days" defaultValue={q.days} inputMode="numeric" className="input" /></div></div>
              <div><label className="label" htmlFor="techId">Who does the work</label><select id="techId" name="techId" defaultValue={q.techId ?? ""} className="input"><option value="">Nobody yet</option>{team.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.role})</option>)}</select></div>
              <button name="act" value="plan" className="btn-ghost w-full">Save the dates</button></form>}
            {q.status !== "declined" && <section className="card p-5"><h2 className="mb-2 font-bold">Payments</h2><OfficePayments pays={pays} due={now >= 0 ? st[now].due : 0} quoteId={q.id} stage={now >= 0 ? now : last} stageNames={names} /></section>}
          </div>
        </div>
      )}
    </>
  );
}
