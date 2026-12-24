"use server";

import { redirect } from "next/navigation";
import { decodeDesign, quote } from "@/lib/solar";
import { addRequest, getRates } from "@/lib/data";

export interface SurveyState { error?: string }

const ROOFS = ["Flat concrete (RCC)", "Sloped / tiled", "Tin or metal sheet", "Ground mount (open land)", "Not sure"];

export async function requestSurvey(_: SurveyState, form: FormData): Promise<SurveyState> {
  if (String(form.get("website") ?? "")) return {}; // filled only by spam bots
  const text = (k: string, max = 200) => String(form.get(k) ?? "").trim().slice(0, max);
  const name = text("name", 80);
  const phone = text("phone", 32).replace(/[^\d+]/g, "");
  const city = text("city", 60);
  const address = text("address", 300);
  const roof = text("roof", 60);
  const email = text("email", 120);
  const date = text("date", 10);
  if (name.length < 2) return { error: "Please enter your name." };
  if (!/^(\+92|0092|0)?3\d{9}$|^\+?\d{10,13}$/.test(phone)) return { error: "Please enter a mobile number we can call, like 03001234567." };
  if (!city) return { error: "Please choose your city." };
  if (address.length < 5) return { error: "Please enter the address where the panels will go." };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "That email address doesn't look right." };
  const today = new Date().toISOString().slice(0, 10);
  const preferredDate = /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= today ? date : null;

  const code = text("design", 12_000);
  const design = decodeDesign(code);
  const q = design ? quote(design, await getRates()) : null;
  const id = await addRequest({
    name, phone, email: email || null, city, address, roofType: ROOFS.includes(roof) ? roof : "",
    preferredDate, message: text("message", 1000),
    systemType: design?.type ?? "", systemKw: q ? String(q.sizing.pvKw) : "", batteryKwh: q ? String(q.sizing.batteryKwh) : "",
    estimate: q?.total ?? 0, design: design ? code : "",
  });
  redirect(`/survey/thanks?ref=${id}`);
}

