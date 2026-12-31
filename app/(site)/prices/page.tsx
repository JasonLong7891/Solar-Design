import type { Metadata } from "next";
import Link from "next/link";
import { Plus, Receipt } from "lucide-react";
import { CATEGORIES, SERVICES } from "@/lib/services";
import { getT } from "@/lib/lang";
import { getPrices } from "@/lib/data";
import { Price } from "@/components/price";
import { ServiceIcon } from "@/components/service-icon";

export async function generateMetadata(): Promise<Metadata> { const t = await getT(); return { title: t("Prices", "قیمتیں") }; }

export default async function PricesPage() {
  const [t, prices] = await Promise.all([getT(), getPrices()]);
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl">{t("Labour ", "مزدوری کی ")}<span className="text-gradient">{t("price list", "قیمتیں")}</span></h1>
      <p className="mt-3 flex max-w-2xl gap-2 text-gray-600"><Receipt className="mt-1 size-4 shrink-0 text-yellow-600" />{t("Parts are charged at the shop's price and you get the receipt. A “from” price is confirmed by the technician before work starts.", "سامان دکان کی قیمت پر ہوگا اور رسید آپ کو ملے گی۔ جہاں ”سے“ لکھا ہے، وہاں ٹیکنیشن کام سے پہلے قیمت پکی کرے گا۔")}</p>
      {CATEGORIES.map((c) => (
        <section key={c.id} className="mt-10">
          <h2 className="text-xl font-bold text-gray-900">{t(c.en, c.ur)}</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {SERVICES.filter((s) => s.cat === c.id).map((s) => (
              <div key={s.id} className="card flex items-center gap-3 p-4">
                <span className="icon-chip size-11"><ServiceIcon name={s.icon} className="size-5" /></span>
                <div className="min-w-0 flex-1"><b className="block text-sm font-semibold text-gray-900">{t(s.en, s.ur)}</b>{s.descEn && <span className="block text-sm text-gray-500">{t(s.descEn, s.descUr!)}</span>}</div>
                <div className="shrink-0 text-end">
                  <p className="text-base font-extrabold text-gray-900 num"><Price t={t} n={prices[s.id]} from={s.from} small="text-xs font-medium text-gray-500" /></p>
                  <Link href={`/book?c=${s.id}:1`} className="mt-1 inline-flex min-h-8 items-center gap-1 text-sm font-semibold text-yellow-700 hover:text-yellow-800" aria-label={`${t("Book", "بک کریں")}: ${t(s.en, s.ur)}`}><Plus className="size-3.5" />{t("Book", "بک کریں")}</Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
