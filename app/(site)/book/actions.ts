"use server";
import { redirect } from "next/navigation";
import { getT } from "@/lib/lang";
import { readContact } from "@/lib/fields";
import { keep, type FormState } from "@/lib/form-values";
import { addJob, availability, getPrices } from "@/lib/data";
import { SLOTS, isDate, today, workingDays } from "@/lib/time";
import { readCart } from "@/lib/cart";
import { toItems } from "@/lib/services";

export async function book(_: FormState, form: FormData): Promise<FormState> {
  if (String(form.get("website") ?? "")) return {}; // filled only by spam bots
  const t = await getT(), values = keep(form);
  const c = readContact(form, t);
  const prices = await getPrices();
  const items = toItems(readCart(form.get("cart")), prices);
  const plan = form.get("plan") === "home";
  if (!items.length && !plan && c.note.length < 5) return { error: t("Choose at least one job, or describe the problem.", "کم از کم ایک کام چنیں یا مسئلہ لکھیں۔"), values };
  if (c.error) return { error: c.error, values };
  const date = String(form.get("date") ?? ""), slot = Number(form.get("slot"));
  const days = workingDays(today(), 7);
  if (!isDate(date) || !days.includes(date) || !SLOTS[slot]) return { error: t("Please choose a day and time.", "براہ کرم دن اور وقت چنیں۔"), values };
  const [day] = await availability([date]);
  if (day.full[slot]) return { error: t("That time has just been taken. Please choose another one.", "یہ وقت ابھی کسی نے لے لیا۔ براہ کرم کوئی اور وقت چنیں۔"), values };
  if (plan) items.push({ id: "home", en: "Home Care, one year", ur: "ہوم کیئر، ایک سال", qty: 1, price: prices.home });
  const job = await addJob({ kind: "repair", name: c.name, phone: c.phone, lang: t.lang, area: c.area, address: c.address, note: c.note, items, date, slot, details: plan ? { plan: "home" } : {} });
  redirect(`/job/${job.token}?new=1`);
}
