import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Search } from "lucide-react";
import { getT } from "@/lib/lang";
import { findJob } from "@/lib/data";
import { mobile } from "@/lib/phone";

export async function generateMetadata(): Promise<Metadata> { const t = await getT(); return { title: t("My booking", "میری بکنگ") }; }

async function find(form: FormData) {
  "use server";
  const phone = mobile(String(form.get("phone") ?? ""));
  const job = phone ? await findJob(String(form.get("ref") ?? ""), phone) : undefined;
  if (!job) { await new Promise((r) => setTimeout(r, 800)); redirect("/track?err=1"); }
  redirect(`/job/${job.token}`);
}

export default async function Track({ searchParams }: { searchParams: Promise<{ err?: string }> }) {
  const [t, { err }] = await Promise.all([getT(), searchParams]);
  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">{t("Find my booking", "میری بکنگ دیکھیں")}</h1>
      <p className="mt-2 text-gray-600">{t("The link in our WhatsApp message opens it directly. No link? Use your booking number.", "ہمارے واٹس ایپ پیغام کا لنک اسے سیدھا کھول دیتا ہے۔ لنک نہ ہو تو بکنگ نمبر لکھیں۔")}</p>
      <form action={find} className="card mt-6 space-y-4 p-5">
        <div><label className="label" htmlFor="ref">{t("Booking number", "بکنگ نمبر")}</label><input id="ref" name="ref" required className="input" placeholder="S-1001" dir="ltr" /></div>
        <div><label className="label" htmlFor="phone">{t("Mobile number you booked with", "جس موبائل نمبر سے بکنگ کی")}</label><input id="phone" name="phone" required inputMode="tel" className="input" placeholder="0300 1234567" dir="ltr" /></div>
        {err && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700" role="alert">{t("We can't find a booking with that number and mobile. Please check both.", "اس بکنگ نمبر اور موبائل سے کوئی بکنگ نہیں ملی۔ براہ کرم دونوں دیکھ لیں۔")}</p>}
        <button className="btn-primary w-full"><Search className="size-4" />{t("Open my booking", "بکنگ کھولیں")}</button>
      </form>
    </div>
  );
}
