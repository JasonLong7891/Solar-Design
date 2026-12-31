"use server";
import { redirect } from "next/navigation";
import { getT } from "@/lib/lang";
import { readContact } from "@/lib/fields";
import { keep, type FormState } from "@/lib/form-values";
import { addJob, availability } from "@/lib/data";
import { LEVELS, SIZES, estimate, type Room } from "@/lib/renovate";
import { SLOTS, isDate, today, workingDays } from "@/lib/time";

const SITES = ["Shop", "Restaurant or café", "Clinic or hospital", "School or academy", "Office", "Factory or warehouse", "Other"];

/** Free visits: to measure a kitchen or bathroom, or to survey a business. */
export async function requestVisit(_: FormState, form: FormData): Promise<FormState> {
  if (String(form.get("website") ?? "")) return {};
  const t = await getT(), values = keep(form), c = readContact(form, t);
  if (c.error) return { error: c.error, values };
  const date = String(form.get("date") ?? ""), slot = Number(form.get("slot"));
  if (!isDate(date) || !workingDays(today(), 7).includes(date) || !SLOTS[slot]) return { error: t("Please choose a day and time.", "براہ کرم دن اور وقت چنیں۔"), values };
  const [day] = await availability([date], "visit");
  if (day.full[slot]) return { error: t("That time is taken. Please choose another one.", "یہ وقت خالی نہیں۔ براہ کرم کوئی اور چنیں۔"), values };
  const base = { name: c.name, phone: c.phone, lang: t.lang, area: c.area, address: c.address, note: c.note, date, slot };
  let token: string;
  if (form.get("kind") === "business") {
    const company = String(form.get("company") ?? "").trim().slice(0, 100), type = String(form.get("type") ?? ""), plan = String(form.get("plan") ?? "");
    if (company.length < 2) return { error: t("Please enter the business name.", "براہ کرم کاروبار کا نام لکھیں۔"), values };
    token = (await addJob({ ...base, kind: "business", details: { company, type: SITES.includes(type) ? type : "Other", plan: ["basic", "standard", "priority"].includes(plan) ? plan : "", afterHours: form.get("afterHours") === "on" } })).token;
  } else {
    const room: Room = form.get("room") === "kitchen" ? "kitchen" : "bathroom";
    const n = (k: string) => Math.min(2, Math.max(0, Math.round(Number(form.get(k)) || 0)));
    const size = n("size"), level = n("level"), e = estimate(room, size, level);
    token = (await addJob({ ...base, kind: "renovation", details: { room, size, level, sizeText: SIZES[room][size][0], levelText: LEVELS[level][0], low: e.low, high: e.high } })).token;
  }
  redirect(`/job/${token}?new=1`);
}
