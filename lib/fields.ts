import { AREAS } from "./site";
import { mobile } from "./phone";
import type { T } from "./i18n";

/** Name, phone, area and address, checked the same way on every form. */
export function readContact(form: FormData, t: T) {
  const text = (k: string, max: number) => String(form.get(k) ?? "").trim().slice(0, max);
  const name = text("name", 80), phone = mobile(text("phone", 32)), area = text("area", 80), address = text("address", 300);
  const error = name.length < 2 ? t("Please enter your name.", "براہ کرم اپنا نام لکھیں۔")
    : !phone ? t("Please enter a Pakistani mobile number, like 0300 1234567.", "براہ کرم پاکستانی موبائل نمبر لکھیں، جیسے 03001234567۔")
    : !AREAS.some((a) => a[0] === area) ? t("Please choose your area.", "براہ کرم اپنا علاقہ چنیں۔")
    : address.length < 5 ? t("Please enter the house number, street and a landmark.", "براہ کرم مکان نمبر، گلی اور قریبی نشانی لکھیں۔") : "";
  return { name, phone: phone ?? "", area, address, note: text("note", 1000), error };
}
