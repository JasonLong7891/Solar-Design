import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, FileText, MessageCircle, Phone, Star } from "lucide-react";
import { rs } from "@/lib/i18n";
import { STATUSES, STATUS_NAME, getJob, jobPayments, jobRef, jobTotal, listStaff, paid, quoteRef, quotesForJob } from "@/lib/data";
import { SLOTS, dateText, slotText, today } from "@/lib/time";
import { MSG } from "@/lib/messages";
import { phoneText, waLink } from "@/lib/phone";
import { origin } from "@/lib/origin";
import { Notice } from "@/components/notice";
import { OfficePayments } from "@/components/office-payments";
import { assignJob, saveJob } from "@/app/admin/actions";

export const metadata: Metadata = { title: "Job", robots: { index: false } };

export default async function JobDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; err?: string }> }) {
  const [{ id }, sp, base] = await Promise.all([params, searchParams, origin()]);
  const job = await getJob(Number(id));
  if (!job) notFound();
  const [team, pays, quotes] = await Promise.all([listStaff(), jobPayments(job.id), quotesForJob(job.id)]);
  const tech = team.find((p) => p.id === job.techId), link = `${base}/job/${job.token}`, total = jobTotal(job), p = paid(pays), d = job.details;
  const asked = job.extras.filter((e) => e.status === "asked");
  const msgs: [string, string][] = [
    ...(job.date && job.slot != null && tech ? [["Confirmation", MSG.confirm(job, `${tech.name}${tech.idNo ? ` (ID ${tech.idNo})` : ""}`, link)], ["Reminder", MSG.reminder(job, link)]] as [string, string][] : []),
    ...asked.map((e) => [`Extra: ${e.name}`, MSG.extra(job, e.name, e.price, link)] as [string, string]),
    ...(job.status === "done" ? [["Bill and guarantee", MSG.done(job, total, link)] as [string, string]] : []),
  ];
  const facts = job.kind === "renovation" ? [`${d.room === "kitchen" ? "Kitchen" : "Bathroom"}, ${d.sizeText}, ${d.levelText} finish`, `Estimate shown: ${rs(Number(d.low))} to ${rs(Number(d.high))}`] : job.kind === "business" ? [`${d.company} (${d.type})`, d.plan ? `Interested in the ${d.plan} plan` : "One job only", d.afterHours ? "Wants work after closing time" : ""] : d.plan === "home" ? ["Joined Home Care for a year"] : [];
  return (
    <>
      <Notice ok={sp.ok} err={sp.err} />
      <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-sm text-mut">{jobRef(job.id)} · booked {job.createdAt.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Karachi" })} · {job.lang === "ur" ? "Urdu" : "English"}</p><h1 className="text-[28px] font-extrabold tracking-tight">{job.name}</h1>
        <p className="mt-1 flex flex-wrap gap-x-4 text-sm"><a href={`tel:+${job.phone}`} className="inline-flex items-center gap-1 font-semibold text-yellow-700"><Phone className="size-3.5" /><bdi dir="ltr">{phoneText(job.phone)}</bdi></a><span dir="auto">{job.address}, {job.area}</span><a className="font-semibold text-yellow-700" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${job.address}, ${job.area}, Pakistan`)}`}>Map</a></p></div>
        <a href={link} target="_blank" className="btn-ghost"><ExternalLink className="size-4" />Customer&apos;s page</a></div>

      <div className="mt-6 grid items-start gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5">
          <section className="card p-5"><h2 className="font-bold">Work</h2>
            {facts.filter(Boolean).map((f) => <p key={f} className="mt-1 text-sm">{f}</p>)}{job.note && <p className="mt-2 rounded-lg bg-gray-50 p-3 text-sm italic" dir="auto">{job.note}</p>}
            <ul className="mt-2 divide-y divide-gray-100 text-sm">{job.items.map((i) => <li key={i.id} className="flex justify-between py-2"><span>{i.en}{i.qty > 1 && ` × ${i.qty}`}{i.from && <span className="text-mut"> (from)</span>}</span><b className="num">{rs(i.price * i.qty)}</b></li>)}{job.extras.map((e) => <li key={e.id} className="flex justify-between py-2"><span dir="auto">{e.name} <span className={e.status === "yes" ? "pill-ok" : e.status === "no" ? "pill-bad" : "pill-warn"}>{e.status === "yes" ? "approved" : e.status === "no" ? "refused" : "waiting for customer"}</span></span><b className="num">{rs(e.price)}</b></li>)}</ul>
            {total > 0 && <p className="flex justify-between border-t border-dashed border-gray-200 pt-2 font-bold"><span>Total</span><span className="num">{rs(total)}</span></p>}
            {(job.tests.insulation != null || job.tests.earth != null || job.tests.note) && <p className="mt-3 rounded-lg bg-gray-50 p-3 text-sm">Tests: {[job.tests.insulation != null && `insulation ${job.tests.insulation} MΩ`, job.tests.earth != null && `earthing ${job.tests.earth} Ω`, job.tests.trip != null && `trips in ${job.tests.trip} ms`, job.tests.note].filter(Boolean).join(", ")}</p>}
          </section>
          <section className="card p-5"><h2 className="font-bold">WhatsApp messages</h2><p className="text-sm text-mut">Each opens in WhatsApp, already written in the customer&apos;s language. You press send.</p>
            <div className="mt-3 flex flex-wrap gap-2">{msgs.map(([label, text]) => <a key={label} href={waLink(job.phone, text)} target="_blank" rel="noreferrer" className="btn bg-green-700 py-2 text-white hover:bg-green-800"><MessageCircle className="size-4" />{label}</a>)}<a href={waLink(job.phone, "")} target="_blank" rel="noreferrer" className="btn-ghost py-2"><MessageCircle className="size-4" />Open the chat</a></div></section>
          {(job.kind !== "repair" || quotes.length > 0) && <section className="card p-5"><h2 className="font-bold">Quotes</h2><ul className="mt-2 space-y-1 text-sm">{quotes.map((q) => <li key={q.id}><Link href={`/admin/quotes/${q.id}`} className="font-semibold text-yellow-700">{quoteRef(q.id)} {q.title}</Link> <span className="text-mut">{q.status}</span></li>)}</ul><Link href={`/admin/quotes/new?job=${job.id}`} className="btn-primary mt-3"><FileText className="size-4" />Write a quote</Link></section>}
          {job.rating && <section className="card p-5"><h2 className="font-bold">Customer&apos;s rating</h2><p className="mt-2 flex gap-0.5" role="img" aria-label={`${job.rating} out of 5`}>{[1, 2, 3, 4, 5].map((n) => <Star key={n} className={`size-5 ${n <= job.rating! ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`} />)}</p>{job.review && <p className="mt-2 text-sm" dir="auto">{job.review}</p>}</section>}
        </div>
        <div className="space-y-5">
          <form action={assignJob} className="card space-y-3 p-5"><h2 className="font-bold">Visit</h2><p className="text-sm text-mut">{tech ? `${tech.name}, ${dateText(job.date)}, ${slotText(job.slot)}` : job.date ? `Asked for ${dateText(job.date)}, ${slotText(job.slot)}` : "No time yet"}</p>
            <input type="hidden" name="id" value={job.id} /><input type="hidden" name="from" value="job" />
            <div><label className="label" htmlFor="techId">Who goes</label><select id="techId" name="techId" required defaultValue={job.techId ?? ""} className="input"><option value="" disabled>Choose…</option>{team.filter((x) => x.active || x.id === job.techId).map((x) => <option key={x.id} value={x.id}>{x.name} ({x.role})</option>)}</select></div>
            <div className="grid grid-cols-2 gap-2"><div><label className="label" htmlFor="date">Day</label><input id="date" type="date" name="date" required defaultValue={job.date ?? today()} className="input" /></div><div><label className="label" htmlFor="slot">Time</label><select id="slot" name="slot" defaultValue={job.slot ?? 0} className="input">{SLOTS.map((s, i) => <option key={i} value={i}>{s[0]}</option>)}</select></div></div>
            <button className="btn-primary w-full">{tech ? "Move the visit" : "Give the job"}</button></form>
          <form action={saveJob} className="card space-y-3 p-5"><h2 className="font-bold">Status and notes</h2><input type="hidden" name="id" value={job.id} />
            <div><label className="label" htmlFor="status">Status</label><select key={job.status} id="status" name="status" defaultValue={job.status} className="input">{STATUSES.map((s) => <option key={s} value={s}>{STATUS_NAME[s]}</option>)}</select></div>
            <div><label className="label" htmlFor="officeNotes">Office notes (customers don&apos;t see these)</label><textarea id="officeNotes" name="officeNotes" rows={3} defaultValue={job.officeNotes} className="input" /></div>
            {job.techId && <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="unassign" className="size-4 accent-yellow-600" />Take it back from {tech?.name}</label>}
            {job.rating && <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="reviewShown" defaultChecked={job.reviewShown} className="size-4 accent-yellow-600" />Show this review on the home page</label>}
            <button className="btn-primary w-full">Save</button></form>
          <section className="card p-5"><h2 className="mb-2 font-bold">Payments</h2><OfficePayments pays={pays} due={Math.max(0, total - p.received - p.claimed)} jobId={job.id} /></section>
        </div>
      </div>
    </>
  );
}
