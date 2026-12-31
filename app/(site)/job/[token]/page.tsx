import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BadgeCheck, Check, CheckCircle2, Clock, IdCard, MapPin, MessageCircle, Phone, ShieldCheck, NotebookPen, Truck, Wrench } from "lucide-react";
import { rs } from "@/lib/i18n";
import { getT } from "@/lib/lang";
import { SITE, areaUr } from "@/lib/site";
import { approvedExtras, getBusiness, getStaff, jobByToken, jobPayments, jobRef, jobTotal, paid } from "@/lib/data";
import { payAccounts, methodName } from "@/lib/business";
import { LEVELS, SIZES, roomName, type Room } from "@/lib/renovate";
import { MSG } from "@/lib/messages";
import { addMonths, dateText, slotText } from "@/lib/time";
import { phoneText, waLink } from "@/lib/phone";
import { origin } from "@/lib/origin";
import { PayBox } from "@/components/pay-box";
import { RateForm } from "@/components/rate-form";
import { PrintButton } from "@/components/print-button";
import { Refresh } from "@/components/refresh";
import { answerExtra, payJob } from "./actions";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> { const t = await getT(); return { title: t("My booking", "میری بکنگ"), robots: { index: false } }; }

export default async function JobPage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ new?: string }> }) {
  const [{ token }, sp, t, b, base] = await Promise.all([params, searchParams, getT(), getBusiness(), origin()]);
  const job = await jobByToken(token);
  if (!job) notFound();
  const [tech, pays] = await Promise.all([job.techId ? getStaff(job.techId) : undefined, jobPayments(job.id)]);
  const ref = jobRef(job.id), link = `${base}/job/${job.token}`, total = jobTotal(job), p = paid(pays), due = total - p.received - p.claimed;
  const d = job.details as { room?: Room; size?: number; level?: number; company?: string; type?: string };
  // What a free visit is for, in words
  const visit = job.kind === "renovation" && d.room ? `${t(`Free visit: new ${d.room}`, `مفت وزٹ: ${roomName(d.room, "ur")}`)}${t(", ", "، ")}${SIZES[d.room][d.size ?? 0][t.ur ? 1 : 0]}${t(", ", "، ")}${LEVELS[d.level ?? 0][t.ur ? 1 : 0]}` : job.kind === "business" ? `${t("Free survey", "مفت سروے")}: ${d.company}` : "";
  const items = job.items.map((i) => `• ${t(i.en, i.ur)}${i.qty > 1 ? ` × ${i.qty}` : ""}`).join("\n") || visit || job.note;
  const booked = waLink(b.whatsapp, MSG.booked({ ...job, lang: t.lang, ref, items, total: total ? rs(total, t.lang) : "", area: t(job.area, areaUr(job.area)) }, link));
  const step = ["new", "confirmed", "onway", "working", "done"].indexOf(job.status);
  const steps = [t("Booked", "بکنگ ہو گئی"), t("Time confirmed", "وقت پکا"), t("On the way", "راستے میں"), t("Working", "کام جاری"), t("Done", "مکمل")];
  const left = job.eta && job.etaAt ? Math.max(0, Math.round(job.eta - (Date.now() - job.etaAt.getTime()) / 60000)) : null;
  const asked = job.extras.filter((e) => e.status === "asked");
  const warranty = job.kind === "repair" ? b.repairWarrantyMonths : b.projectWarrantyMonths;
  const tests = job.tests;
  const when = job.date ? `${dateText(job.date, t.lang)}${t(", ", "، ")}${slotText(job.slot, t.lang)}` : "";
  const title = {
    new: t("We have your booking", "آپ کی بکنگ مل گئی"), confirmed: t(`See you ${dateText(job.date, "en")}`, `${dateText(job.date, "ur")} کو ملتے ہیں`),
    onway: left ? t(`About ${left} minutes away`, `تقریباً ${left} منٹ دور`) : t("Arriving now", "پہنچنے والے ہیں"),
    working: t("Work in progress", "کام جاری ہے"), done: t("All done", "کام مکمل"), cancelled: t("This booking was cancelled", "یہ بکنگ منسوخ ہو گئی"),
  }[job.status] ?? "";
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 md:px-6">
      {["new", "confirmed", "onway", "working"].includes(job.status) && <Refresh />}
      <p className="text-sm text-gray-500">{t("Booking", "بکنگ نمبر")} <bdi dir="ltr">{ref}</bdi></p>
      <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl">{title}</h1>

      {job.status !== "cancelled" && (
        <ol className="mt-6 grid grid-cols-5 gap-1.5 print:hidden">{steps.map((s, i) => <li key={s} aria-current={i === step ? "step" : undefined} className="text-center"><span className={`mx-auto block h-1.5 rounded-full ${i <= step ? "bg-yellow-500" : "bg-gray-200"}`} /><span className={`mt-2 block text-[11px] leading-tight sm:text-sm ${i === step ? "font-bold text-gray-900" : "text-gray-500"}`}>{s}</span></li>)}</ol>
      )}

      {job.status === "new" && (
        <section className={`mt-6 rounded-2xl p-6 ${sp.new ? "bg-green-50 ring-1 ring-green-600/15" : "bg-yellow-50 ring-1 ring-yellow-600/15"}`}>
          <h2 className="text-lg font-bold text-gray-900">{t("One more step: send it on WhatsApp", "ایک آخری قدم: واٹس ایپ پر بھیجیں")}</h2>
          <p className="mt-1 text-sm text-gray-700">{t("Your message is already written. Add photos of the problem if you can. We reply there to confirm the time and your technician.", "پیغام پہلے سے لکھا ہوا ہے۔ ہو سکے تو مسئلے کی تصویریں بھی بھیج دیں۔ ہم وہیں وقت اور ٹیکنیشن کی تصدیق کریں گے۔")}</p>
          {b.whatsapp ? <a href={booked} target="_blank" rel="noreferrer" className="btn mt-4 bg-green-700 px-5 py-3 text-base text-white hover:bg-green-800"><MessageCircle className="size-5" />{t("Send on WhatsApp", "واٹس ایپ پر بھیجیں")}</a>
            : <p className="mt-3 text-sm font-semibold text-gray-900">{t("Your booking is saved. We will call you to confirm.", "آپ کی بکنگ محفوظ ہے۔ ہم تصدیق کے لیے آپ کو کال کریں گے۔")}</p>}
        </section>
      )}

      {job.status === "onway" && (
        <div className="card mt-6 overflow-hidden" aria-hidden="true"><svg viewBox="0 0 700 150" className="block w-full"><rect width="700" height="150" fill="#f9fafb" /><g fill="#f3f4f6"><rect x="20" y="16" width="150" height="44" rx="6" /><rect x="200" y="16" width="190" height="44" rx="6" /><rect x="420" y="16" width="110" height="44" rx="6" /><rect x="20" y="98" width="230" height="40" rx="6" /><rect x="280" y="98" width="180" height="40" rx="6" /></g><path className="route" d="M110 80h480" stroke="#eab308" strokeWidth="6" fill="none" /><g transform="translate(60 50)"><path d="M0 8h42l16 14v18H0z" fill="#ca8a04" /><path d="M40 12h3l11 10H40z" fill="#fff" /><circle cx="13" cy="41" r="7" fill="#111827" /><circle cx="45" cy="41" r="7" fill="#111827" /></g><path d="M596 92V60l30-24 30 24v32z" fill="#ea580c" /><rect x="618" y="70" width="16" height="22" fill="#fff" /></svg></div>
      )}

      {asked.length > 0 && (
        <section className="mt-6 rounded-2xl border-2 border-orange-300 bg-orange-50 p-6">
          <h2 className="text-lg font-bold text-gray-900">{t("We found something extra. Your decision:", "ایک اضافی کام نکلا ہے۔ فیصلہ آپ کا:")}</h2>
          {asked.map((e) => (
            <form key={e.id} action={answerExtra} className="mt-4 flex flex-wrap items-center gap-3 border-t border-orange-200 pt-4">
              <input type="hidden" name="token" value={job.token} /><input type="hidden" name="extra" value={e.id} />
              <span className="min-w-40 flex-1 font-semibold text-gray-900" dir="auto">{e.name}</span><b className="text-xl num">{rs(e.price, t.lang)}</b>
              <button name="answer" value="yes" className="btn-primary">{t("Approve", "منظور ہے")}</button><button name="answer" value="no" className="btn-ghost">{t("No, skip it", "نہیں، رہنے دیں")}</button>
            </form>
          ))}
        </section>
      )}

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <section className="card p-5">
          <h2 className="font-bold text-gray-900">{t("Visit", "وزٹ")}</h2>
          <ul className="mt-3 space-y-2 text-sm text-gray-700">
            {when && <li className="flex gap-2"><Clock className="mt-0.5 size-4 shrink-0 text-yellow-600" />{when}</li>}
            <li className="flex gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-yellow-600" /><span dir="auto">{job.address}, {t(job.area, areaUr(job.area))}</span></li>
            {visit && <li className="flex gap-2"><Wrench className="mt-0.5 size-4 shrink-0 text-yellow-600" /><span dir="auto">{visit}</span></li>}
            {job.note && <li className="flex gap-2"><NotebookPen className="mt-0.5 size-4 shrink-0 text-yellow-600" /><span dir="auto">{job.note}</span></li>}
          </ul>
          {b.whatsapp && ["new", "confirmed"].includes(job.status) && <a className="mt-4 inline-block text-sm font-semibold text-yellow-700 print:hidden" target="_blank" rel="noreferrer" href={waLink(b.whatsapp, t(`${ref}: I need to change the time or cancel.`, `${ref}: مجھے وقت بدلنا یا منسوخ کرنا ہے۔`))}>{t("Change the time or cancel", "وقت بدلیں یا منسوخ کریں")}</a>}
        </section>
        <section className="card p-5">
          <h2 className="font-bold text-gray-900">{t("Your technician", "آپ کا ٹیکنیشن")}</h2>
          {tech ? (
            <div className="mt-3 flex items-center gap-3"><span className="grid size-12 shrink-0 place-items-center rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 text-lg font-bold text-white">{tech.name[0]}</span>
              <div className="text-sm"><b className="block text-base text-gray-900">{tech.name}</b>{tech.idNo && <span className="flex items-center gap-1 text-gray-600"><IdCard className="size-4" />ID {tech.idNo}</span>}{tech.phone && job.status !== "done" && <a href={`tel:+${tech.phone}`} className="mt-1 inline-flex items-center gap-1 font-semibold text-yellow-700 print:hidden"><Phone className="size-3.5" /><bdi dir="ltr">{phoneText(tech.phone)}</bdi></a>}</div></div>
          ) : <p className="mt-3 flex gap-2 text-sm text-gray-600"><Truck className="size-4 shrink-0 text-yellow-600" />{t("The name and ID number appear here before the visit.", "نام اور آئی ڈی نمبر وزٹ سے پہلے یہاں آ جائے گا۔")}</p>}
        </section>
      </div>

      {(job.items.length > 0 || job.extras.length > 0) && (
        <section className="card mt-5 p-5">
          <h2 className="font-bold text-gray-900">{job.status === "done" ? t("Bill", "بل") : t("Price", "قیمت")}</h2>
          <ul className="mt-2 divide-y divide-gray-100 text-sm">
            {job.items.map((i) => <li key={i.id} className="flex justify-between gap-3 py-2.5"><span>{t(i.en, i.ur)}{i.qty > 1 && <> × <span className="num">{i.qty}</span></>}{i.from && job.status !== "done" && <span className="text-gray-500"> ({t("from", "کم از کم")})</span>}</span><b className="shrink-0 num">{rs(i.price * i.qty, t.lang)}</b></li>)}
            {job.extras.filter((e) => e.status !== "asked").map((e) => <li key={e.id} className={`flex justify-between gap-3 py-2.5 ${e.status === "no" ? "text-gray-400 line-through" : ""}`}><span dir="auto">{e.name}</span><b className="shrink-0 num">{rs(e.price, t.lang)}</b></li>)}
          </ul>
          <div className="mt-2 flex items-baseline justify-between border-t border-dashed border-gray-200 pt-3"><span className="font-semibold">{t("Total", "کل")}</span><b className="text-2xl font-extrabold tracking-tight num">{rs(total, t.lang)}</b></div>
          {approvedExtras(job.extras) === 0 && job.status !== "done" && <p className="mt-1 text-sm text-gray-500">{t("Labour only. Parts are added at the shop's price after you approve them.", "صرف مزدوری۔ سامان آپ کی منظوری کے بعد دکان کی قیمت پر شامل ہوگا۔")}</p>}
          {pays.filter((x) => x.status !== "rejected").map((x) => <p key={x.id} className="mt-2 flex items-center justify-between text-sm"><span className="inline-flex items-center gap-1.5">{x.status === "received" ? <CheckCircle2 className="size-4 text-green-600" /> : <Clock className="size-4 text-amber-600" />}{methodName(x.method, t.ur)}: {x.status === "received" ? t("received", "موصول") : t("we're checking it", "تصدیق ہو رہی ہے")}</span><b className="num">{rs(x.amount, t.lang)}</b></p>)}
        </section>
      )}

      {job.status === "done" && due > 0 && (
        <section className="card mt-5 p-5 print:hidden">
          <h2 className="mb-3 font-bold text-gray-900">{t(`Pay ${rs(due)}`, `${rs(due, "ur")} ادا کریں`)}</h2>
          <PayBox amount={due} refText={ref} accounts={payAccounts(b)} whatsapp={b.whatsapp} action={payJob} hidden={{ token: job.token }}
            proof={Object.fromEntries(["jazzcash", "easypaisa", "bank"].map((m) => [m, MSG.paid({ name: job.name, lang: t.lang }, ref, due, methodName(m, t.ur))]))}
            cashNote={t("Pay your technician in cash. They mark it as received and it shows here.", "نقد رقم ٹیکنیشن کو دیں۔ وہ وصولی درج کریں گے اور یہاں نظر آ جائے گی۔")} />
        </section>
      )}

      {job.status === "done" && (
        <section className="card mt-5 p-5">
          <h2 className="font-bold text-gray-900">{t("Keep this record", "یہ ریکارڈ سنبھال کر رکھیں")}</h2>
          <ul className="mt-3 space-y-3 text-sm text-gray-700">
            {job.doneOn && warranty > 0 && <li className="flex gap-2"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-green-600" /><span><b>{t("Guarantee until", "گارنٹی:")} {dateText(addMonths(job.doneOn, warranty), t.lang)} {addMonths(job.doneOn, warranty).slice(0, 4)}{t("", " تک")}</b><br />{t("If the same fault comes back, we fix it without labour charges.", "وہی خرابی دوبارہ آئے تو ہم بغیر مزدوری کے ٹھیک کریں گے۔")}</span></li>}
            {(tests.insulation != null || tests.earth != null) && <li className="flex gap-2"><BadgeCheck className="mt-0.5 size-4 shrink-0 text-green-600" /><span><b>{t("Electrical test readings", "بجلی کے ٹیسٹ کی ریڈنگ")}</b><br />{tests.insulation != null && <>{t("Insulation", "انسولیشن")} <bdi dir="ltr">{tests.insulation} MΩ</bdi>{" · "}</>}{tests.earth != null && <>{t("Earthing", "ارتھنگ")} <bdi dir="ltr">{tests.earth} Ω</bdi></>}{tests.trip != null && <> · {t("Safety breaker trips in", "سیفٹی بریکر ٹرپ")} <bdi dir="ltr">{tests.trip} ms</bdi></>}{tests.note && <><br /><span dir="auto">{tests.note}</span></>}</span></li>}
            {job.signName && <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-green-600" /><span><b>{t("Signed by", "دستخط:")} <bdi>{job.signName}</bdi></b>{job.signPath && <svg viewBox="0 0 340 130" className="mt-1 h-16 w-44" aria-hidden="true"><path d={job.signPath} fill="none" stroke="#111827" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>}</span></li>}
          </ul>
          <PrintButton label={t("Print or save as PDF", "پرنٹ یا پی ڈی ایف")} />
        </section>
      )}
      {job.status === "done" && <section className="card mt-5 p-5 print:hidden"><h2 className="font-bold text-gray-900">{t(`How did ${SITE.name} do?`, `${SITE.nameUr} کا کام کیسا لگا؟`)}</h2><RateForm token={job.token} rating={job.rating} review={job.review} /></section>}
    </div>
  );
}
