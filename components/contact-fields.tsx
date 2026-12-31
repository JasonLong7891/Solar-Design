"use client";
import { AREAS } from "@/lib/site";
import { useT } from "./lang-provider";

export function ContactFields({ v, noteLabel, notePlaceholder }: { v: Record<string, string>; noteLabel?: string; notePlaceholder?: string }) {
  const t = useT();
  return (
    <>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <div><label className="label" htmlFor="name">{t("Your name", "آپ کا نام")}</label><input id="name" name="name" defaultValue={v.name} required className="input" autoComplete="name" /></div>
      <div><label className="label" htmlFor="phone">{t("WhatsApp mobile number", "واٹس ایپ موبائل نمبر")}</label><input id="phone" name="phone" defaultValue={v.phone} required className="input" inputMode="tel" autoComplete="tel" placeholder="0300 1234567" dir="ltr" /></div>
      <div><label className="label" htmlFor="area">{t("Area", "علاقہ")}</label>
        <select key={v.area ?? ""} id="area" name="area" required defaultValue={v.area ?? ""} className="input"><option value="" disabled>{t("Choose…", "چنیں…")}</option>{AREAS.map(([en, ur]) => <option key={en} value={en}>{t(en, ur)}</option>)}</select></div>
      <div><label className="label" htmlFor="address">{t("House, street and a landmark", "مکان، گلی اور قریبی نشانی")}</label><input id="address" name="address" defaultValue={v.address} required className="input" autoComplete="street-address" /></div>
      {noteLabel && <div className="sm:col-span-2"><label className="label" htmlFor="note">{noteLabel}</label><textarea id="note" name="note" rows={3} defaultValue={v.note} className="input" placeholder={notePlaceholder} /></div>}
    </>
  );
}
