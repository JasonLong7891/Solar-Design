import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Banknote, CheckCircle2, MapPin, MessageCircle, Phone, Square, SquareCheck, Truck } from "lucide-react";
import { rs } from "@/lib/i18n";
import { requireTech } from "@/lib/auth";
import { getT } from "@/lib/lang";
import { getJob, getPrices, jobPayments, jobRef, jobTotal, paid } from "@/lib/data";
import { checksFor, needsTests } from "@/lib/checks";
import { CATEGORIES, SERVICES } from "@/lib/services";
import { areaUr } from "@/lib/site";
import { slotText } from "@/lib/time";
import { MSG } from "@/lib/messages";
import { waLink } from "@/lib/phone";
import { origin } from "@/lib/origin";
import { Signature } from "@/components/signature";
import { TestInputs } from "@/components/test-inputs";
import { Refresh } from "@/components/refresh";
import { addExtra, cashReceived, finishJob, setArrived, setOnWay, settleExtra, tick } from "../../../actions";

export const metadata: Metadata = { title: "Job", robots: { index: false } };

export default async function TechJob({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ err?: string }> }) {
  const [{ id }, { err }, tech, t, base, prices] = await Promise.all([params, searchParams, requireTech(), getT(), origin(), getPrices()]);
  const job = await getJob(Number(id));
  if (!job || job.techId !== tech.id) notFound();
  const pays = await jobPayments(job.id), p = paid(pays), total = jobTotal(job), due = total - p.received - p.claimed, link = `${base}/job/${job.token}`;
  const checks = checksFor(job.items), left = checks.filter((c) => !job.checks.includes(c.id)).length, asked = job.extras.filter((e) => e.status === "asked"), repair = job.kind === "repair", d = job.details;
  const H = "text-lg font-bold text-gray-900", hid = <input type="hidden" name="id" value={job.id} />;
  const errors: Record<string, string> = {
    extra: t("Choose a job or write what it is, with a price.", "کام چنیں یا لکھیں، قیمت کے ساتھ۔"), checks: t("Tick every step first.", "پہلے تمام مراحل پر نشان لگائیں۔"),
    asked: t("The customer hasn't answered about the extra work yet.", "گاہک نے اضافی کام کا جواب ابھی نہیں دیا۔"), tests: t("The readings must pass, or write a note saying why not.", "ریڈنگ ٹھیک ہونی چاہیے، ورنہ وجہ لکھیں۔"), sign: t("The customer must write their name and sign.", "گاہک اپنا نام لکھے اور دستخط کرے۔"),
  };
  const Wa = ({ text, label }: { text: string; label: string }) => <a href={waLink(job.phone, text)} target="_blank" rel="noreferrer" className="btn w-full bg-green-700 py-3 text-base text-white hover:bg-green-800"><MessageCircle className="size-5" />{label}</a>;
  return (
    <div className="space-y-4">
      <Link href="/tech" className="inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-yellow-700"><ArrowLeft className="size-4 rtl:rotate-180" />{t("All jobs", "تمام کام")}</Link>
      <section className="card p-5"><p className="text-sm text-gray-500"><bdi dir="ltr">{jobRef(job.id)}</bdi> · {slotText(job.slot, t.lang)}</p><h1 className="text-2xl! font-extrabold tracking-tight">{job.name}</h1>
        <p className="mt-1 flex gap-1.5 text-gray-700"><MapPin className="mt-1 size-4 shrink-0" /><span dir="auto">{job.address}, {t(job.area, areaUr(job.area))}</span></p>
        <div className="mt-4 grid grid-cols-2 gap-2"><a href={`tel:+${job.phone}`} className="btn-ghost"><Phone className="size-4" />{t("Call", "کال")}</a><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${job.address}, ${job.area}, Pakistan`)}`} target="_blank" rel="noreferrer" className="btn-ghost"><MapPin className="size-4" />{t("Map", "نقشہ")}</a></div>
        {job.note && <p className="mt-3 rounded-lg bg-yellow-50 p-3 text-sm" dir="auto">{job.note}</p>}{job.officeNotes && <p className="mt-2 whitespace-pre-line rounded-lg bg-gray-50 p-3 text-sm" dir="auto"><b>{t("Office", "دفتر")}:</b> {job.officeNotes}</p>}
        {!repair && <p className="mt-3 text-sm">{job.kind === "business" ? `${d.company} (${d.type})${d.plan ? `, ${d.plan}` : ""}` : `${d.room === "kitchen" ? t("Kitchen", "کچن") : t("Bathroom", "باتھ روم")}, ${d.sizeText}, ${d.levelText}`}</p>}
      </section>
      {err && errors[err] && <p role="alert" className="rounded-xl bg-red-50 p-4 font-semibold text-red-700">{errors[err]}</p>}

      {["new", "confirmed"].includes(job.status) && <form action={setOnWay} className="card space-y-3 p-5">{hid}<label htmlFor="eta" className={H}>{t("How long will it take you?", "پہنچنے میں کتنا وقت لگے گا؟")}</label><select id="eta" name="eta" defaultValue="30" className="input text-base">{[10, 20, 30, 45, 60, 90].map((m) => <option key={m} value={m}>{t(`${m} minutes`, `${m} منٹ`)}</option>)}</select><button className="btn-primary w-full py-3 text-base"><Truck className="size-5" />{t("I'm on my way", "میں نکل رہا ہوں")}</button></form>}
      {job.status === "onway" && <section className="card space-y-3 p-5"><Wa text={MSG.onway(job, tech.name, job.eta ?? 30, link)} label={t("Tell the customer on WhatsApp", "گاہک کو واٹس ایپ کریں")} /><form action={setArrived}>{hid}<button className="btn-primary w-full py-3 text-base">{t("I've arrived, start the job", "پہنچ گیا، کام شروع")}</button></form></section>}

      {job.status === "working" && repair && <>
        {asked.length > 0 && <Refresh seconds={15} />}
        <section className="card p-5"><h2 className={H}>{t("Steps", "مراحل")} <span className="text-sm font-medium text-gray-500">{left ? t(`${left} left`, `${left} باقی`) : t("all done", "سب مکمل")}</span></h2>
          <div className="mt-2 divide-y divide-gray-100">{checks.map((c) => { const on = job.checks.includes(c.id); return <form key={c.id} action={tick}>{hid}<input type="hidden" name="check" value={c.id} /><button aria-pressed={on} className="flex min-h-14 w-full cursor-pointer items-center gap-3 text-start">{on ? <SquareCheck className="size-6 shrink-0 text-green-600" /> : <Square className="size-6 shrink-0 text-gray-400" />}<span className={on ? "text-gray-500" : "font-semibold"}>{t(c.en, c.ur)}</span></button></form>; })}</div></section>

        <section className="card p-5"><h2 className={H}>{t("Price", "قیمت")}</h2>
          <ul className="mt-1 divide-y divide-gray-100 text-sm">{job.items.map((i) => <li key={i.id} className="flex justify-between gap-3 py-2"><span>{t(i.en, i.ur)}{i.qty > 1 && ` × ${i.qty}`}</span><b className="num">{rs(i.price * i.qty, t.lang)}</b></li>)}{job.extras.filter((e) => e.status !== "asked").map((e) => <li key={e.id} className={`flex justify-between gap-3 py-2 ${e.status === "no" ? "text-gray-400 line-through" : ""}`}><span dir="auto">{e.name}</span><b className="num">{rs(e.price, t.lang)}</b></li>)}</ul>
          {asked.map((e) => <div key={e.id} className="mt-3 rounded-xl border-2 border-orange-300 bg-orange-50 p-4"><p className="flex justify-between gap-3 font-semibold"><span dir="auto">{e.name}</span><span className="num">{rs(e.price, t.lang)}</span></p><p className="mt-1 text-sm text-gray-700">{t("Waiting for the customer. Don't start this yet.", "گاہک کے جواب کا انتظار۔ یہ کام ابھی شروع نہ کریں۔")}</p>
            <div className="mt-3 space-y-2"><Wa text={MSG.extra(job, e.name, e.price, link)} label={t("Ask on WhatsApp", "واٹس ایپ پر پوچھیں")} /><form action={settleExtra} className="grid grid-cols-3 gap-2">{hid}<input type="hidden" name="extra" value={e.id} /><button name="answer" value="yes" className="btn-ghost px-2">{t("Customer says yes", "گاہک نے ہاں کہا")}</button><button name="answer" value="no" className="btn-ghost px-2">{t("Says no", "نہیں کہا")}</button><button name="answer" value="remove" className="btn-ghost px-2">{t("Remove", "ہٹائیں")}</button></form></div></div>)}
          <details className="mt-3 border-t border-gray-100 pt-3"><summary className="min-h-10 cursor-pointer font-semibold text-yellow-700">{t("Add extra work or parts", "اضافی کام یا سامان شامل کریں")}</summary>
            <form action={addExtra} className="mt-2 space-y-3">{hid}
              <div><label className="label" htmlFor="service">{t("From the price list", "قیمتوں کی فہرست سے")}</label><select id="service" name="service" className="input" defaultValue=""><option value="">{t("Something else", "کچھ اور")}</option>{CATEGORIES.map((c) => <optgroup key={c.id} label={t(c.en, c.ur)}>{SERVICES.filter((s) => s.cat === c.id).map((s) => <option key={s.id} value={s.id}>{t(s.en, s.ur)}, {rs(prices[s.id], t.lang)}</option>)}</optgroup>)}</select></div>
              <div className="grid grid-cols-[1.6fr_1fr] gap-2"><div><label className="label" htmlFor="ename">{t("Or write it (parts too)", "یا خود لکھیں (سامان بھی)")}</label><input id="ename" name="name" className="input" placeholder={t("20 A breaker", "20 ایمپیئر بریکر")} dir="auto" /></div><div><label className="label" htmlFor="eprice">{t("Price, Rs", "قیمت، روپے")}</label><input id="eprice" name="price" inputMode="numeric" className="input" dir="ltr" /></div></div>
              <button className="btn-ghost w-full">{t("Ask the customer", "گاہک سے پوچھیں")}</button></form></details>
          <p className="mt-3 flex items-baseline justify-between border-t border-dashed border-gray-200 pt-3"><b>{t("Total", "کل")}</b><b className="text-2xl font-extrabold num">{rs(total, t.lang)}</b></p></section>

        <form action={finishJob} className="space-y-4">{hid}
          {needsTests(job.items) && <section className="card p-5"><h2 className={H}>{t("Test readings", "ٹیسٹ ریڈنگ")}</h2><p className="mb-3 text-sm text-gray-500">{t("These go on the customer's record.", "یہ گاہک کے ریکارڈ میں جائیں گی۔")}</p><TestInputs start={job.tests} /></section>}
          <section className="card space-y-3 p-5"><h2 className={H}>{t("Customer checks and signs", "گاہک دیکھ کر دستخط کرے")}</h2><div><label className="label" htmlFor="signName">{t("Customer's name", "گاہک کا نام")}</label><input id="signName" name="signName" defaultValue={job.name} className="input" /></div><Signature />
            <div><label className="label" htmlFor="officeNote">{t("Note for the office (optional)", "دفتر کے لیے نوٹ (اختیاری)")}</label><textarea id="officeNote" name="officeNote" rows={2} className="input" dir="auto" /></div>
            <button className="btn-primary w-full py-3 text-base"><CheckCircle2 className="size-5" />{t("Finish the job", "کام مکمل کریں")}</button></section></form>
      </>}
      {job.status === "working" && !repair && <form action={finishJob} className="card space-y-3 p-5">{hid}<label htmlFor="officeNote" className={H}>{t("Measurements and notes for the quote", "کوٹیشن کے لیے ناپ اور نوٹ")}</label><textarea id="officeNote" name="officeNote" rows={7} className="input" dir="auto" placeholder={t("8 x 5 ft, walls 9 ft. Old pipes GI. Customer likes grey tiles.", "8 x 5 فٹ، دیوار 9 فٹ۔ پرانے پائپ GI۔ گاہک کو گرے ٹائل پسند ہے۔")} /><button className="btn-primary w-full py-3 text-base">{t("Send to the office", "دفتر بھیجیں")}</button></form>}

      {job.status === "done" && <section className="card space-y-4 p-5"><h2 className="flex items-center gap-2 text-xl font-bold text-green-700"><CheckCircle2 className="size-6" />{t("Finished", "مکمل")}</h2>
        {total > 0 && <><p className="flex items-baseline justify-between"><span>{t("Bill", "بل")}</span><b className="text-3xl font-extrabold num">{rs(total, t.lang)}</b></p>
          {due > 0 ? <form action={cashReceived} className="space-y-3 rounded-xl bg-gray-50 p-4">{hid}<label className="font-semibold" htmlFor="amount">{t("Cash received, Rs", "نقد وصول، روپے")}</label><input id="amount" name="amount" inputMode="numeric" defaultValue={due} className="input text-lg font-bold" dir="ltr" /><button className="btn-primary w-full py-3"><Banknote className="size-5" />{t("I have the cash", "رقم مل گئی")}</button><p className="text-sm text-gray-600">{t("For JazzCash, Easypaisa or bank, the customer pays from their own page.", "جاز کیش، ایزی پیسہ یا بینک کے لیے گاہک اپنے صفحے سے ادائیگی کرے گا۔")}</p></form>
            : <p className="rounded-xl bg-green-50 p-4 font-semibold text-green-800">{p.claimed > 0 ? t("The customer says it's paid. The office is checking.", "گاہک کے مطابق ادائیگی ہو گئی۔ دفتر تصدیق کر رہا ہے۔") : t("Paid in full", "پوری ادائیگی ہو گئی")}</p>}
          <Wa text={MSG.done(job, total, link)} label={t("Send the bill on WhatsApp", "بل واٹس ایپ کریں")} /></>}
        <Link href="/tech" className="btn-ghost w-full">{t("Next job", "اگلا کام")}</Link></section>}
    </div>
  );
}
