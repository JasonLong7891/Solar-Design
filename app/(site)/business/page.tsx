import type { Metadata } from "next";
import { Building2, FileText, Moon, Receipt, UserCheck } from "lucide-react";
import { rs } from "@/lib/i18n";
import { getT } from "@/lib/lang";
import { availability, getPrices } from "@/lib/data";
import { today, workingDays } from "@/lib/time";
import { VisitForm } from "@/components/visit-form";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> { const t = await getT(); return { title: t("For business", "کاروبار کے لیے") }; }

export default async function BusinessPage() {
  const [t, prices, days] = await Promise.all([getT(), getPrices(), availability(workingDays(today(), 7), "visit")]);
  const plans: [string, string, string[]][] = [
    [t("Basic", "بیسک"), rs(prices.biz_basic, t.lang), [t("Every 3 months", "ہر 3 ماہ بعد"), t("Next working day", "اگلے کاروباری دن"), "5%", t("Small shops, offices", "چھوٹی دکانیں، دفاتر")]],
    [t("Standard", "اسٹینڈرڈ"), rs(prices.biz_standard, t.lang), [t("Every month", "ہر ماہ"), t("Same day", "اسی دن"), "10%", t("Restaurants, schools", "ریسٹورنٹ، اسکول")]],
    [t("Priority", "ترجیحی"), rs(prices.biz_priority, t.lang), [t("Twice a month", "مہینے میں دو بار"), t("Within 4 hours, 9 am to 10 pm", "4 گھنٹے میں، صبح 9 سے رات 10"), "15%", t("Clinics, cold storage", "کلینک، کولڈ اسٹوریج")]],
  ];
  const rows = [t("Planned checks", "باقاعدہ جانچ"), t("When something fails", "خرابی کی صورت میں"), t("Off other labour", "دوسری مزدوری پر رعایت"), t("Suits", "موزوں")];
  return (
    <>
      <section className="bg-gradient-to-br from-gray-900 to-amber-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 md:px-6 md:py-20">
          <p className="pill bg-white/10 text-yellow-300"><Building2 className="size-3.5" />{t("Shops, clinics, schools, restaurants, offices", "دکانیں، کلینک، اسکول، ریسٹورنٹ، دفاتر")}</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-extrabold leading-[1.08] tracking-tight md:text-6xl">{t("We work after you close, so you open on time", "ہم آپ کے بند ہونے کے بعد کام کرتے ہیں، تاکہ آپ وقت پر کھولیں")}</h1>
          <p className="mt-5 max-w-2xl text-lg text-gray-300">{t("Three-phase boards, extra load for new ACs, rewiring, LED lighting and staff washrooms.", "تھری فیز بورڈ، نئے اے سی کا لوڈ، ری وائرنگ، ایل ای ڈی لائٹنگ اور اسٹاف واش روم۔")}</p>
          <a href="#survey" className="btn mt-7 bg-yellow-400 px-5 py-3 text-base text-gray-900 hover:bg-yellow-300">{t("Book a free survey", "مفت سروے بک کریں")}</a>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-14 md:px-6">
        <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 md:text-3xl">{t("Monthly maintenance", "ماہانہ دیکھ بھال")}</h2>
        <p className="mt-1 text-gray-600">{t("One price per site, each month. Repairs outside the plan are quoted first.", "ہر جگہ کی ایک ماہانہ قیمت۔ پلان سے باہر کی مرمت کی قیمت پہلے بتائی جاتی ہے۔")}</p>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {plans.map(([name, price, cells], i) => (
            <div key={name} className={`card p-6 ${i === 1 ? "ring-2 ring-yellow-400" : ""}`}>
              <h3 className="text-lg font-bold text-gray-900">{name}</h3><p className="mt-2 text-3xl font-extrabold tracking-tight text-gray-900 num">{price}</p><p className="text-sm text-gray-500">{t("a month, per site", "ماہانہ، فی جگہ")}</p>
              <dl className="mt-4 divide-y divide-gray-100 text-sm">{rows.map((r, n) => <div key={r} className="flex justify-between gap-4 py-2.5"><dt className="text-gray-500">{r}</dt><dd className="text-end font-medium text-gray-900">{cells[n]}</dd></div>)}</dl>
            </div>
          ))}
        </div>
      </section>
      <section className="bg-gray-50/70"><div className="mx-auto grid max-w-7xl gap-5 px-4 py-14 sm:grid-cols-2 md:px-6 lg:grid-cols-4">
        {([[Moon, t("After closing or Sunday", "بند ہونے کے بعد یا اتوار"), t("Your customers never see a ladder.", "آپ کے گاہک سیڑھی بھی نہیں دیکھیں گے۔")], [UserCheck, t("One contact person", "ایک رابطہ نمبر"), t("The engineer who surveys your site stays on your job.", "جو انجینئر سروے کرے گا، وہی کام سنبھالے گا۔")], [FileText, t("Test reports", "ٹیسٹ رپورٹ"), t("Readings for every board and circuit we touch.", "جس بورڈ اور سرکٹ پر کام ہو، اس کی ریڈنگ۔")], [Receipt, t("30% advance, balance on completion", "30% ایڈوانس، باقی مکمل ہونے پر"), t("Larger jobs are paid in stages. Proper invoices for your accounts.", "بڑے کام مرحلہ وار۔ حساب کتاب کے لیے باقاعدہ انوائس۔")]] as const).map(([Icon, h, d]) => (
          <div key={h} className="flex gap-3"><span className="icon-chip size-11"><Icon className="size-5" /></span><div><b className="text-gray-900">{h}</b><p className="mt-0.5 text-sm text-gray-600">{d}</p></div></div>
        ))}
      </div></section>
      <section id="survey" className="mx-auto max-w-5xl scroll-mt-28 px-4 py-14 md:px-6">
        <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 md:text-3xl">{t("Free site survey", "مفت سائٹ سروے")}</h2>
        <p className="mt-2 text-gray-600">{t("Our engineer checks your load and wiring and sends an itemised quote on WhatsApp.", "ہمارا انجینئر لوڈ اور وائرنگ دیکھ کر تفصیلی کوٹیشن واٹس ایپ پر بھیجتا ہے۔")}</p>
        <div className="card mt-6 p-5 md:p-6"><VisitForm kind="business" days={days} /></div>
      </section>
    </>
  );
}
