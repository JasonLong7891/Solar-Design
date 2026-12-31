import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckCircle2, Circle, Clock } from "lucide-react";
import { rs } from "@/lib/i18n";
import { getT } from "@/lib/lang";
import { getBusiness, paid, quoteByToken, quotePayments, quoteRef, quoteTotals } from "@/lib/data";
import { STAGES } from "@/lib/renovate";
import { payAccounts, methodName } from "@/lib/business";
import { MSG } from "@/lib/messages";
import { dateText, today } from "@/lib/time";
import { AcceptQuote } from "@/components/accept-quote";
import { PayBox } from "@/components/pay-box";
import { PrintButton } from "@/components/print-button";
import { payStage } from "./actions";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> { const t = await getT(); return { title: t("Your quote", "آپ کا کوٹیشن"), robots: { index: false } }; }

export default async function QuotePage({ params }: { params: Promise<{ token: string }> }) {
  const [{ token }, t, b] = await Promise.all([params, getT(), getBusiness()]);
  const q = await quoteByToken(token);
  if (!q) notFound();
  const pays = await quotePayments(q.id), sum = quoteTotals(q), ref = quoteRef(q.id), signed = q.status === "accepted" || q.status === "finished";
  const base = sum.base, noTax = q.taxPct === 0;
  const stageState = q.stagePct.map((_, i) => { const p = paid(pays, i); return { due: sum.stages[i] - p.received - p.claimed, received: p.received >= sum.stages[i], checking: p.claimed > 0, open: signed && i < q.stagesDone }; });
  const next = stageState.findIndex((s) => s.open && s.due > 0);
  const stageName = (i: number) => (STAGES[i] ? t(STAGES[i].en, STAGES[i].ur) : t(`Stage ${i + 1}`, `مرحلہ ${i + 1}`));
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:px-6">
      <p className="text-sm text-gray-500">{t("Quote", "کوٹیشن")} <bdi dir="ltr">{ref}</bdi> · {t("for", "برائے")} <bdi>{q.name}</bdi>{!signed && <> · {t("valid until", "مدت:")} {dateText(q.validUntil, t.lang)}{t("", " تک")}</>}</p>
      <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl" dir="auto">{q.title}</h1>
      <p className="mt-2 text-gray-600">{q.startOn && <>{t("Starts", "کام شروع:")} {dateText(q.startOn, t.lang)}{t(". ", "۔ ")}</>}{t(`Takes about ${q.days} working days.`, `تقریباً ${q.days} دن لگیں گے۔`)}</p>
      {signed && <p className="mt-4 flex items-center gap-2 rounded-xl bg-green-50 p-4 text-sm font-semibold text-green-800"><CheckCircle2 className="size-5 shrink-0" />{t("Accepted by", "منظوری:")} <bdi>{q.signName}</bdi></p>}
      {q.status === "declined" && <p className="mt-4 rounded-xl bg-gray-100 p-4 text-sm text-gray-700">{t("This quote is closed.", "یہ کوٹیشن بند ہو چکا ہے۔")}</p>}
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="card p-5 md:p-6">
          <table className="w-full text-sm">
            <thead><tr><th scope="col" className="border-b-2 border-gray-900 pb-2 text-start">{t("Work and materials", "کام اور سامان")}</th><th scope="col" className="border-b-2 border-gray-900 pb-2 ps-3 text-end">{t("Price", "قیمت")}</th></tr></thead>
            <tbody>
              {q.lines.map((l, i) => <tr key={i}><td className="border-b border-gray-100 py-2.5" dir="auto">{l.name}{l.qty > 1 && <span className="text-gray-500"> × {l.qty}</span>}</td><td className="border-b border-gray-100 py-2.5 ps-3 text-end font-semibold num">{rs(l.qty * l.price, t.lang)}</td></tr>)}
              {signed && q.picked.map((i) => q.options[i] && <tr key={`o${i}`}><td className="border-b border-gray-100 py-2.5" dir="auto">{q.options[i].name}</td><td className="border-b border-gray-100 py-2.5 ps-3 text-end font-semibold num">{rs(q.options[i].price, t.lang)}</td></tr>)}
            </tbody>
            <tfoot>
              {!noTax && <tr><td className="pt-3 text-gray-600">{t(`Sales tax, ${q.taxPct}%`, `سیلز ٹیکس، ${q.taxPct}%`)}</td><td className="ps-3 pt-3 text-end num">{rs(sum.tax, t.lang)}</td></tr>}
              <tr><td className="pt-3 text-base font-bold">{t("Total", "کل")}</td><td className="ps-3 pt-3 text-end text-xl font-extrabold num">{rs(sum.total, t.lang)}</td></tr>
            </tfoot>
          </table>
          <div className="mt-5 rounded-xl bg-gray-50 p-4 text-sm text-gray-700"><b className="text-gray-900">{t("Not included", "شامل نہیں")}</b><p className="mt-1" dir="auto">{q.excluded || t("Hidden damage behind old tiles. If we find any, we stop, send photos and a price, and wait for your answer.", "پرانی ٹائلوں کے پیچھے چھپا نقصان۔ ایسا کچھ ملے تو ہم رک کر تصویریں اور قیمت بھیجتے ہیں اور آپ کے جواب کا انتظار کرتے ہیں۔")}</p></div>
          <PrintButton label={t("Print or save as PDF", "پرنٹ یا پی ڈی ایف")} />
        </div>
        {q.status === "sent" ? <AcceptQuote token={q.token} base={base} taxPct={q.taxPct} options={q.options} stagePct={q.stagePct} expired={q.validUntil < today()} /> : signed && (
          <div className="space-y-5">
            <section className="card p-5"><h2 className="font-bold text-gray-900">{t("Payments", "ادائیگیاں")}</h2>
              <ol className="mt-2 divide-y divide-gray-100 text-sm">{stageState.map((s, i) => <li key={i} className="flex items-start gap-2.5 py-3">{s.received ? <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-green-600" /> : s.checking ? <Clock className="mt-0.5 size-5 shrink-0 text-amber-600" /> : <Circle className="mt-0.5 size-5 shrink-0 text-gray-300" />}<span className="flex-1"><b className="block text-gray-900">{stageName(i)}</b><span className="text-gray-500">{s.received ? t("Paid", "ادا ہو گیا") : s.checking && s.due <= 0 ? t("We're checking your payment", "ادائیگی کی تصدیق ہو رہی ہے") : s.open ? t("Ready to pay", "ادائیگی کے لیے تیار") : t("After this stage is finished", "یہ مرحلہ مکمل ہونے پر")}</span></span><b className="num">{rs(sum.stages[i], t.lang)}</b></li>)}</ol>
            </section>
            {next >= 0 && <section className="card p-5 print:hidden"><h2 className="mb-3 font-bold text-gray-900">{stageName(next)}: {rs(stageState[next].due, t.lang)}</h2>
              <PayBox key={next} amount={stageState[next].due} refText={ref} accounts={payAccounts(b)} whatsapp={b.whatsapp} action={payStage} hidden={{ token: q.token, stage: next }}
                proof={Object.fromEntries(["jazzcash", "easypaisa", "bank"].map((m) => [m, MSG.paid({ name: q.name, lang: t.lang }, ref, stageState[next].due, methodName(m, t.ur))]))}
                cashNote={t("Give the cash to our engineer or at our office and ask for a receipt. It shows here once we record it.", "نقد رقم ہمارے انجینئر کو یا دفتر میں دیں اور رسید لیں۔ اندراج کے بعد یہاں نظر آ جائے گی۔")} /></section>}
          </div>
        )}
      </div>
    </div>
  );
}
