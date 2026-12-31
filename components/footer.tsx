import Link from "next/link";
import { BadgeCheck, IdCard, Receipt, ShieldCheck } from "lucide-react";
import { SITE } from "@/lib/site";
import type { T } from "@/lib/i18n";
import type { Business } from "@/lib/business";
import { phoneText, waLink } from "@/lib/phone";
import { Logo } from "./logo";

export function Footer({ t, b }: { t: T; b: Business }) {
  const cols: [typeof IdCard, string, string][] = [
    [IdCard, t("Our own team, in uniform", "ہماری اپنی ٹیم، یونیفارم میں"), t("You get the technician's name and ID number before the visit", "وزٹ سے پہلے ٹیکنیشن کا نام اور آئی ڈی نمبر آپ کو ملتا ہے")],
    [Receipt, t("Price before work", "کام سے پہلے قیمت"), t("Nothing extra starts until you approve it", "آپ کی منظوری کے بغیر کوئی اضافی کام نہیں")],
    [BadgeCheck, t("Tested electrics", "ٹیسٹ شدہ بجلی"), t("Insulation and earthing readings in writing", "انسولیشن اور ارتھنگ کی ریڈنگ تحریری طور پر")],
    [ShieldCheck, t("Written guarantee", "تحریری گارنٹی"), t(`${b.repairWarrantyMonths} months on repairs, ${b.projectWarrantyMonths} on kitchens and bathrooms`, `مرمت پر ${b.repairWarrantyMonths} ماہ، کچن اور باتھ روم پر ${b.projectWarrantyMonths} ماہ`)],
  ];
  return (
    <footer className="border-t border-gray-100 bg-white print:hidden">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-[1.2fr_2fr] md:px-6">
        <div>
          <Logo t={t} />
          <p className="mt-4 max-w-xs text-sm text-gray-500">{t(`Electrical repairs, plumbing, kitchens and bathrooms within ${SITE.radiusKm} km of ${SITE.city}.`, `${SITE.cityUr} کے ${SITE.radiusKm} کلومیٹر کے اندر بجلی اور پلمبنگ کی مرمت، کچن اور باتھ روم۔`)}</p>
          <div className="mt-4 space-y-1 text-sm">
            {b.phone && <p><a href={`tel:+${b.phone}`} className="font-medium text-yellow-700"><bdi dir="ltr">{phoneText(b.phone)}</bdi></a></p>}
            {b.whatsapp && <p><a href={waLink(b.whatsapp, "")} target="_blank" rel="noreferrer" className="font-medium text-yellow-700">{t("WhatsApp us", "واٹس ایپ کریں")}</a></p>}
            {b.address && <p className="text-gray-500">{b.address}</p>}
          </div>
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          {cols.map(([Icon, h, d]) => <div key={h} className="flex gap-3"><span className="icon-chip size-10"><Icon className="size-5" /></span><div><b className="text-sm text-gray-900">{h}</b><p className="mt-0.5 text-sm text-gray-500">{d}</p></div></div>)}
        </div>
      </div>
      <div className="border-t border-gray-100">
        <div className="mx-auto flex max-w-7xl flex-wrap gap-x-6 gap-y-1 px-4 py-6 text-xs text-gray-500 md:px-6">
          <span>© {new Date().getFullYear()} {t(SITE.name, SITE.nameUr)}</span>
          {b.licence && <span>{t("Electrical contractor licence", "الیکٹریکل کنٹریکٹر لائسنس")} <bdi>{b.licence}</bdi></span>}
          {b.ntn && <span>NTN <bdi>{b.ntn}</bdi></span>}
          <span className="ms-auto flex gap-4"><Link href="/tech" className="hover:text-yellow-700">{t("Technicians", "ٹیکنیشن")}</Link><Link href="/admin" className="hover:text-yellow-700">{t("Office", "دفتر")}</Link></span>
        </div>
      </div>
    </footer>
  );
}
