import type { Metadata } from "next";
import { SERVICES } from "@/lib/services";
import { readCart } from "@/lib/cart";
import { payWords } from "@/lib/business";
import { getT } from "@/lib/lang";
import { availability, getBusiness, getPrices } from "@/lib/data";
import { today, workingDays } from "@/lib/time";
import { BookForm } from "@/components/book-form";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> { const t = await getT(); return { title: t("Book a repair", "مرمت بک کریں") }; }

export default async function BookPage({ searchParams }: { searchParams: Promise<{ c?: string; plan?: string }> }) {
  const { c, plan } = await searchParams;
  const [t, prices, b, days] = await Promise.all([getT(), getPrices(), getBusiness(), availability(workingDays(today(), 7))]);
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-6">
      <h1 className="mb-6 text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl">{t("Book a ", "")}<span className="text-gradient">{t("repair visit", "مرمت کا وزٹ بک کریں")}</span></h1>
      <BookForm pay={payWords(b, t.ur)} wa={!!b.whatsapp} services={SERVICES.map((s) => ({ ...s, price: prices[s.id] }))} start={readCart(c)} days={days} plan={plan === "home" ? { price: prices.home } : undefined} />
    </div>
  );
}
