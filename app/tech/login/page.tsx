import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LogIn } from "lucide-react";
import { getT } from "@/lib/lang";
import { currentTech } from "@/lib/auth";
import { listStaff } from "@/lib/data";
import { Logo } from "@/components/logo";
import { LangButton } from "@/components/lang-button";
import { techSignIn } from "../actions";

export const metadata: Metadata = { title: "Technicians", robots: { index: false } };
export const dynamic = "force-dynamic";
export default async function TechLogin({ searchParams }: { searchParams: Promise<{ err?: string }> }) {
  if (await currentTech()) redirect("/tech");
  const [t, { err }, team] = await Promise.all([getT(), searchParams, listStaff(true)]);
  const able = team.filter((p) => p.pin);
  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-br from-yellow-50 via-amber-50 to-orange-50 px-4 py-8">
      <div className="card w-full max-w-sm p-6">
        <div className="flex items-center justify-between"><Logo t={t} /><LangButton t={t} /></div>
        <h1 className="mt-6 text-xl! font-bold text-gray-900">{t("Technician sign in", "ٹیکنیشن سائن اِن")}</h1>
        {able.length === 0 ? <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{t("No one has been added yet. The office adds you under Team & settings.", "ابھی کسی کا اندراج نہیں ہوا۔ دفتر ٹیم میں آپ کا نام اور پن شامل کرے گا۔")}</p> : (
          <form action={techSignIn} className="mt-4 space-y-4">
            <fieldset><legend className="label">{t("Who are you?", "آپ کون ہیں؟")}</legend><div className="grid grid-cols-2 gap-2">{able.map((p, i) => <label key={p.id} className="flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border border-gray-200 px-3 font-semibold has-checked:border-yellow-500 has-checked:bg-yellow-50"><input type="radio" name="id" value={p.id} required defaultChecked={able.length === 1 && i === 0} className="size-4 accent-yellow-600" />{p.name}</label>)}</div></fieldset>
            <div><label className="label" htmlFor="pin">{t("PIN", "پن")}</label><input id="pin" name="pin" type="password" inputMode="numeric" autoComplete="current-password" required className="input text-center text-2xl tracking-[0.4em]" dir="ltr" /></div>
            {err && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700" role="alert">{err === "locked" ? t("Too many wrong PINs. Try again in 15 minutes.", "کئی بار غلط پن لکھا گیا۔ 15 منٹ بعد کوشش کریں۔") : t("That PIN isn't right.", "پن درست نہیں۔")}</p>}
            <button className="btn-primary w-full py-3 text-base"><LogIn className="size-5" />{t("Sign in", "سائن اِن")}</button>
          </form>
        )}
      </div>
    </div>
  );
}
