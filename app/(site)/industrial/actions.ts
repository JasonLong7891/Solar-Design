"use server";

import { redirect } from "next/navigation";
import { CITIES, PERFORMANCE_RATIO, planFor } from "@/lib/solar";
import { addRequest, getRates } from "@/lib/data";
import { industrialEstimate } from "@/lib/industrial";
import { keep, type FormState } from "@/lib/form-values";

export type IndustrialState = FormState;
const SITES = ["Factory or mill roof", "Warehouse or shed", "Open land", "School, hospital or office", "Farm or tube wells", "Cold storage", "Other"];

export async function requestIndustrial(_: IndustrialState, form: FormData): Promise<IndustrialState> {
  if (String(form.get("website") ?? "")) return {};
  const text = (k: string, max = 200) => String(form.get(k) ?? "").trim().slice(0, max);
  const num = (k: string) => { const v = Number(text(k, 20).replace(/,/g, "")); return Number.isFinite(v) && v > 0 ? v : 0; };
  const company = text("company", 120), name = text("name", 80), phone = text("phone", 32).replace(/[^\d+]/g, ""), email = text("email", 120), city = text("city", 60);
  const kw = Math.min(1000, Math.max(0, Math.round(num("kw"))));
  if (company.length < 2) return { error: "Please enter the company or organisation name.", values: keep(form) };
  if (name.length < 2) return { error: "Please enter a contact name.", values: keep(form) };
  if (!/^(\+92|0092|0)?3\d{9}$|^\+?\d{10,13}$/.test(phone)) return { error: "Please enter a phone number we can call, like 03001234567.", values: keep(form) };
  if (!city) return { error: "Please choose a city.", values: keep(form) };
  if (kw < 25) return { error: "Industrial systems start at 25 kW. For smaller systems, use Design my system.", values: keep(form) };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "That email address doesn't look right.", values: keep(form) };
  const rates = await getRates();
  const est = industrialEstimate(kw, CITIES.find((c) => c.name === city)?.psh ?? 4.8, rates);
  const id = await addRequest({
    name, phone, email: email || null, city, address: text("address", 300), roofType: SITES.includes(text("site", 60)) ? text("site", 60) : "",
    message: text("message", 1500), systemType: "industrial", systemKw: String(kw), batteryKwh: "", estimate: est.total, design: "", kind: "industrial",
    details: { company, sanctionedKw: num("sanctioned"), monthlyUnits: num("units"), monthly: form.get("monthly") === "on", plan: planFor(est.total, kw, rates)?.monthly ?? null, pr: PERFORMANCE_RATIO },
  });
  redirect(`/survey/thanks?ref=${id}`);
}
