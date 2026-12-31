import Link from "next/link";
import { Bath, Building2, CalendarCheck, ClipboardList, MapPin, MessageCircle, Phone, Tags, Wallet } from "lucide-react";
import { SITE } from "@/lib/site";
import type { T } from "@/lib/i18n";
import { payWords, type Business } from "@/lib/business";
import { phoneText, waLink } from "@/lib/phone";
import { Logo } from "./logo";
import { LangButton } from "./lang-button";

export function Header({ t, b }: { t: T; b: Business }) {
  const nav: [string, string, typeof Tags][] = [
    ["/prices", t("Prices", "قیمتیں"), Tags],
    ["/renovate", t("Kitchens & bathrooms", "کچن اور باتھ روم"), Bath],
    ["/business", t("For business", "کاروبار کے لیے"), Building2],
    ["/track", t("My booking", "میری بکنگ"), ClipboardList],
  ];
  return (
    <header className="sticky top-0 z-40 w-full print:hidden">
      <div className="hidden border-b border-gray-100 bg-gray-50 text-xs text-gray-600 md:block">
        <div className="mx-auto flex max-w-7xl items-center gap-6 px-6 py-2">
          <span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5 text-yellow-600" />{t("Working within", "خدمات")} <b className="text-gray-900">{t(`${SITE.radiusKm} km of ${SITE.city}`, `${SITE.cityUr} کے ${SITE.radiusKm} کلومیٹر کے اندر`)}</b></span>
          <span className="inline-flex items-center gap-1.5"><Wallet className="size-3.5 text-yellow-600" />{t("Pay by", "ادائیگی:")} {payWords(b, t.ur)}</span>
          {b.phone && <a href={`tel:+${b.phone}`} className="ms-auto inline-flex items-center gap-1.5 hover:text-yellow-700"><Phone className="size-3.5 text-yellow-600" />{t("Call", "کال کریں")} <bdi dir="ltr">{phoneText(b.phone)}</bdi></a>}
        </div>
      </div>
      <div className="border-b border-gray-100 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 md:gap-4 md:px-6">
          <Logo t={t} />
          <nav className="ms-auto flex items-center gap-1 text-sm font-medium">
            {nav.map(([href, label, Icon]) => <Link key={href} href={href} className="hidden items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-gray-700 transition-colors hover:text-yellow-600 lg:inline-flex"><Icon className="size-4" />{label}</Link>)}
          </nav>
          <LangButton t={t} />
          {b.whatsapp && <a href={waLink(b.whatsapp, t("Assalam o Alaikum, I need some work done at home.", "السلام علیکم، مجھے گھر میں کام کروانا ہے۔"))} target="_blank" rel="noreferrer" className="btn-outline hidden whitespace-nowrap px-3 py-2 md:inline-flex"><MessageCircle className="size-4" />{t("WhatsApp", "واٹس ایپ")}</a>}
          <Link href="/book" className="btn-primary whitespace-nowrap px-3 py-2"><CalendarCheck className="hidden size-4 sm:block" />{t("Book now", "بک کریں")}</Link>
        </div>
        <div className="flex gap-1 overflow-x-auto border-t border-gray-100 px-4 py-2 text-sm font-medium text-gray-700 lg:hidden [scrollbar-width:none]">
          {nav.map(([href, label]) => <Link key={href} href={href} className="shrink-0 rounded-md px-2.5 py-1.5 hover:text-yellow-600">{label}</Link>)}
        </div>
      </div>
    </header>
  );
}
