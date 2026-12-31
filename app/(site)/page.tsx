import Link from "next/link";
import { ArrowRight, Banknote, Building2, CalendarCheck, CheckCircle2, CloudLightning, ClipboardList, HardHat, MapPin, MessageCircle, Plus, Smartphone, Star, Sun, Wrench } from "lucide-react";
import { SERVICES } from "@/lib/services";
import { SITE, TOWNS } from "@/lib/site";
import { payWords } from "@/lib/business";
import { rs } from "@/lib/i18n";
import { getT } from "@/lib/lang";
import { getBusiness, getPrices, shownReviews } from "@/lib/data";
import { estimate } from "@/lib/renovate";
import { waLink } from "@/lib/phone";
import { Price } from "@/components/price";
import { QuickPick } from "@/components/quick-pick";
import { RoomPicture } from "@/components/room-picture";
import { ServiceIcon } from "@/components/service-icon";
import { Stages } from "@/components/stages";

export const dynamic = "force-dynamic";

const H2 = "text-2xl font-extrabold tracking-tight text-gray-900 md:text-3xl";

export default async function Home() {
  const [t, prices, b, reviews] = await Promise.all([getT(), getPrices(), getBusiness(), shownReviews()]);
  const services = SERVICES.map((s) => ({ ...s, price: prices[s.id] }));
  const hero = ["fan_install", "socket", "breaker", "leak"].map((id) => services.find((s) => s.id === id)!);
  const popular = services.filter((s) => s.popular);
  const pay = payWords(b, t.ur);
  const bath = estimate("bathroom", 1, 1);
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-yellow-50 via-amber-50 to-orange-50">
        <div className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-yellow-300/30 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 md:px-6 lg:grid-cols-[1.1fr_1fr] lg:py-20">
          <div>
            <p className="pill-info"><MapPin className="size-3.5" />{t(`${SITE.city} and ${SITE.radiusKm} km around`, `${SITE.cityUr} اور ${SITE.radiusKm} کلومیٹر تک`)}</p>
            <h1 className="mt-4 text-4xl font-extrabold leading-[1.05] tracking-tight text-gray-900 md:text-6xl">{t("Home repairs, with the ", "گھر کی مرمت، ")}<span className="text-gradient">{t("price up front", "قیمت پہلے")}</span></h1>
            <p className="mt-5 max-w-xl text-lg text-gray-600">{t("Fans, breakers, water motors, leaks, or a whole new kitchen or bathroom. Pick the job, pick a two-hour window, and pay when it works.", "پنکھے، بریکر، پانی کی موٹر، رساؤ، یا نیا کچن اور باتھ روم۔ کام چنیں، دو گھنٹے کا وقت چنیں، اور کام ٹھیک ہونے پر ادائیگی کریں۔")}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/book" className="btn-primary px-5 py-3 text-base"><CalendarCheck className="size-5" />{t("Book a repair", "مرمت بک کریں")}</Link>
              <Link href="/renovate" className="btn-ghost px-5 py-3 text-base"><HardHat className="size-5" />{t("Plan a kitchen or bathroom", "کچن یا باتھ روم کا اندازہ")}</Link>
            </div>
            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-600">
              {[t("Uniformed team", "یونیفارم والی ٹیم"), t("Booking on WhatsApp", "واٹس ایپ پر بکنگ"), pay[0].toUpperCase() + pay.slice(1)].map((x) => <span key={x} className="inline-flex items-center gap-1.5"><CheckCircle2 className="size-4 text-green-600" />{x}</span>)}
            </div>
          </div>
          <QuickPick services={hero} start={{ fan_install: 1, socket: 2 }} />
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-14 md:px-6">
        <h2 className={H2}>{t("Booked in two minutes, followed on your phone", "دو منٹ میں بکنگ، فون پر پوری خبر")}</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {([
            [ClipboardList, t("Choose jobs and a time", "کام اور وقت چنیں"), t("Add several small jobs to one visit. You see the labour price for each one.", "ایک ہی وزٹ میں کئی چھوٹے کام شامل کریں۔ ہر کام کی مزدوری سامنے ہے۔")],
            [MessageCircle, t("Confirm on WhatsApp", "واٹس ایپ پر تصدیق"), t("Send the booking with one tap, add photos if you like, and get your technician's name and ID.", "ایک کلک سے بکنگ بھیجیں، چاہیں تو تصویریں بھی، اور ٹیکنیشن کا نام اور آئی ڈی پائیں۔")],
            [Banknote, t("Pay when it works", "کام ہونے پر ادائیگی"), t(`Anything extra needs your approval first. Then pay by ${pay}.`, `ہر اضافی کام پہلے آپ کی منظوری سے۔ پھر ادائیگی: ${pay}۔`)],
          ] as const).map(([Icon, h, d], i) => (
            <div key={h} className="card p-6">
              <div className="flex items-center gap-3"><span className="icon-chip size-11"><Icon className="size-5" /></span><span className="text-sm font-bold text-yellow-700">{t(`Step ${i + 1}`, `مرحلہ ${i + 1}`)}</span></div>
              <h3 className="mt-4 text-lg font-bold text-gray-900">{h}</h3><p className="mt-1.5 text-sm text-gray-600">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Popular jobs */}
      <section className="bg-gray-50/70">
        <div className="mx-auto max-w-7xl px-4 py-14 md:px-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div><h2 className={H2}>{t("Popular jobs", "زیادہ ہونے والے کام")}</h2><p className="mt-1 text-gray-600">{t("Labour prices. Parts are charged at the shop's price, with the receipt.", "یہ مزدوری کی قیمتیں ہیں۔ سامان دکان کی قیمت پر، رسید کے ساتھ۔")}</p></div>
            <Link href="/prices" className="inline-flex items-center gap-1 text-sm font-semibold text-yellow-700 hover:text-yellow-800">{t("All prices", "تمام قیمتیں")}<ArrowRight className="size-4 rtl:rotate-180" /></Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {popular.map((s) => (
              <div key={s.id} className="card lift flex flex-col p-4 md:p-5">
                <span className="icon-chip size-12"><ServiceIcon name={s.icon} className="size-6" /></span>
                <h3 className="mt-4 text-sm font-semibold text-gray-900 md:text-base">{t(s.en, s.ur)}</h3>
                {s.descEn && <p className="mt-1 hidden text-sm text-gray-500 sm:block">{t(s.descEn, s.descUr!)}</p>}
                <div className="mt-auto pt-4">
                  <p className="text-lg font-extrabold tracking-tight text-gray-900 num md:text-xl"><Price t={t} n={s.price} from={s.from} /></p>
                  <Link href={`/book?c=${s.id}:1`} className="btn-ghost mt-3 w-full py-2" aria-label={`${t("Book", "بک کریں")}: ${t(s.en, s.ur)}`}><Plus className="size-4" />{t("Book", "بک کریں")}</Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Kitchens and bathrooms */}
      <section className="mx-auto max-w-7xl px-4 py-14 md:px-6">
        <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <h2 className={H2}>{t("A new bathroom or kitchen, paid in stages", "نیا باتھ روم یا کچن، ادائیگی مرحلہ وار")}</h2>
            <p className="mt-3 text-gray-600">{t(`A 35 to 55 sq ft bathroom with full tiles usually costs ${rs(bath.low)} to ${rs(bath.high)} and takes about ${bath.days} working days. We measure for free and give you a fixed, itemised price.`, `35 سے 55 مربع فٹ کا مکمل ٹائل والا باتھ روم عموماً ${rs(bath.low, "ur")} سے ${rs(bath.high, "ur")} میں، تقریباً ${bath.days} دن میں بنتا ہے۔ ہم مفت ناپ لے کر ہر چیز کی الگ قیمت کے ساتھ پکا کوٹیشن دیتے ہیں۔`)}</p>
            <p className="mt-3 text-gray-600">{t("The 30% advance buys your tiles and fittings, and you get the shop receipts. After that you pay only for finished work.", "30% ایڈوانس سے آپ کی ٹائلیں اور فٹنگ خریدی جاتی ہے اور دکان کی رسیدیں آپ کو ملتی ہیں۔ اس کے بعد ادائیگی صرف مکمل ہونے والے کام کی۔")}</p>
            <Link href="/renovate" className="btn-primary mt-6 px-5 py-3">{t("Estimate mine", "اپنا اندازہ لگائیں")}<ArrowRight className="size-4 rtl:rotate-180" /></Link>
          </div>
          <div className="card overflow-hidden"><RoomPicture room="bathroom" level={1} label={t("Drawing of a finished bathroom", "تیار باتھ روم کا خاکہ")} /></div>
        </div>
        <div className="mt-8"><Stages t={t} total={bath.mid} /></div>
      </section>

      {/* Home plan */}
      <section className="mx-auto max-w-7xl px-4 pb-14 md:px-6">
        <div className="grid items-center gap-6 rounded-2xl border border-yellow-100 bg-gradient-to-br from-yellow-50 via-white to-amber-50 p-6 shadow-sm md:grid-cols-[1.3fr_1fr] md:p-10">
          <div>
            <h2 className={H2}>{t("Home Care: checked before the heat and before the rains", "ہوم کیئر: گرمی اور برسات سے پہلے جانچ")}</h2>
            <ul className="mt-4 grid gap-3 text-sm text-gray-700 sm:grid-cols-2">
              {([
                [Sun, t("April: AC load, breakers and loose joints", "اپریل: اے سی کا لوڈ، بریکر اور ڈھیلے جوڑ")],
                [CloudLightning, t("Before the monsoon: earthing and outdoor points", "مون سون سے پہلے: ارتھنگ اور باہر کے پوائنٹ")],
                [Wrench, t("10% off labour, all year", "پورا سال مزدوری پر 10% رعایت")],
                [CalendarCheck, t("First in line when something breaks", "خرابی پر سب سے پہلے آپ کی باری")],
              ] as const).map(([Icon, x]) => <li key={x} className="flex gap-2"><Icon className="mt-0.5 size-4 shrink-0 text-yellow-600" />{x}</li>)}
            </ul>
          </div>
          <div className="md:text-end">
            <p className="text-4xl font-extrabold tracking-tight text-gray-900 num">{rs(prices.home, t.lang)}</p><p className="text-sm text-gray-500">{t("for a whole year", "پورے سال کے لیے")}</p>
            <Link href="/book?plan=home" className="btn-primary mt-4 px-5 py-3">{t("Join Home Care", "ہوم کیئر لیں")}</Link>
          </div>
        </div>
      </section>

      {/* Business */}
      <section className="mx-auto max-w-7xl px-4 pb-14 md:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-gray-900 to-amber-900 p-8 text-white md:p-10">
          <div className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-yellow-400/20 blur-3xl" />
          <div className="relative grid items-center gap-6 md:grid-cols-[1.4fr_1fr]">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight md:text-3xl">{t("Shops, clinics, schools and restaurants", "دکانیں، کلینک، اسکول اور ریسٹورنٹ")}</h2>
              <p className="mt-2 text-gray-300">{t(`We work after closing time, and look after your electrics from ${rs(prices.biz_basic)} a month.`, `ہم آپ کے بند ہونے کے بعد کام کرتے ہیں، اور بجلی کی دیکھ بھال ${rs(prices.biz_basic, "ur")} ماہانہ سے۔`)}</p>
            </div>
            <div className="md:text-end"><Link href="/business" className="btn bg-yellow-400 px-5 py-3 text-gray-900 hover:bg-yellow-300"><Building2 className="size-4" />{t("See business plans", "کاروباری پلان دیکھیں")}</Link></div>
          </div>
        </div>
      </section>

      {/* Reviews: only real ones, chosen in the office */}
      {reviews.length > 0 && (
        <section className="bg-gray-50/70">
          <div className="mx-auto max-w-7xl px-4 py-14 md:px-6">
            <h2 className={H2}>{t("From finished jobs", "مکمل ہونے والے کاموں پر رائے")}</h2>
            <div className="mt-6 grid gap-5 md:grid-cols-3">
              {reviews.map((r) => (
                <figure key={r.id} className="card p-6">
                  <div className="flex gap-0.5" role="img" aria-label={`${r.rating} / 5`}>{[1, 2, 3, 4, 5].map((n) => <Star key={n} className={`size-4 ${n <= (r.rating ?? 0) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`} />)}</div>
                  {r.review && <blockquote className="mt-3 text-gray-700" dir="auto">{r.review}</blockquote>}
                  <figcaption className="mt-4 text-sm text-gray-500"><b className="text-gray-900">{r.name.split(" ")[0]}</b>, {r.area}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Areas */}
      <section className="border-t border-gray-100">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-8 gap-y-4 px-4 py-10 md:px-6">
          <div className="flex items-center gap-3"><span className="icon-chip size-11"><MapPin className="size-5" /></span><h2 className="text-lg font-bold text-gray-900">{t("Where we work", "ہم کہاں کام کرتے ہیں")}</h2></div>
          <ul className="flex flex-wrap gap-2">{TOWNS.map(([en, ur]) => <li key={en} className="rounded-full border border-gray-200 px-3 py-1 text-sm text-gray-700">{t(en, ur)}</li>)}</ul>
          {b.whatsapp && <a href={waLink(b.whatsapp, t("Assalam o Alaikum, do you work in my area?", "السلام علیکم، کیا آپ میرے علاقے میں کام کرتے ہیں؟"))} target="_blank" rel="noreferrer" className="ms-auto inline-flex items-center gap-1.5 text-sm font-semibold text-yellow-700"><Smartphone className="size-4" />{t("Ask about your area", "اپنے علاقے کا پوچھیں")}</a>}
        </div>
      </section>
    </>
  );
}
