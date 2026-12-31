import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/noto-nastaliq-urdu";
import "./globals.css";
import { SITE } from "@/lib/site";
import { getT } from "@/lib/lang";
import { LangProvider } from "@/components/lang-provider";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  const name = t(SITE.name, SITE.nameUr);
  return {
    title: { default: t(`${name}: electrical repairs, kitchens and bathrooms in ${SITE.city}`, `${name}: ${SITE.cityUr} میں بجلی کی مرمت، کچن اور باتھ روم`), template: `%s | ${name}` },
    description: t("See the price, pick a time and book on WhatsApp. Pay after the work.", "قیمت دیکھیں، وقت چنیں اور واٹس ایپ پر بک کریں۔ ادائیگی کام کے بعد۔"),
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const t = await getT();
  return (
    <html lang={t.lang} dir={t.ur ? "rtl" : "ltr"}>
      <body className="min-h-screen bg-white font-sans"><LangProvider lang={t.lang}>{children}</LangProvider></body>
    </html>
  );
}
