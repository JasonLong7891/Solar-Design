"use server";
import { revalidatePath } from "next/cache";
import { getT } from "@/lib/lang";
import { keep, type FormState } from "@/lib/form-values";
import { addPayment, getBusiness, paid, quoteByToken, quotePayments, quoteTotals, updateQuote } from "@/lib/data";
import { payAccounts } from "@/lib/business";
import { today } from "@/lib/time";

export async function acceptQuote(_: FormState, form: FormData): Promise<FormState> {
  const [t, q] = await Promise.all([getT(), quoteByToken(String(form.get("token") ?? ""))]);
  if (!q || q.status !== "sent") return { error: t("This quote can't be accepted any more.", "یہ کوٹیشن اب منظور نہیں ہو سکتا۔") };
  if (q.validUntil < today()) return { error: t("This quote has expired. Please ask us for a new one.", "اس کوٹیشن کی مدت ختم ہو گئی۔ براہ کرم نیا کوٹیشن منگوائیں۔") };
  const name = String(form.get("signName") ?? "").trim().slice(0, 80);
  if (name.length < 3) return { error: t("Please type your full name to accept.", "منظوری کے لیے اپنا پورا نام لکھیں۔"), values: keep(form) };
  const picked = [...new Set(String(form.get("picked") ?? "").split(",").filter(Boolean).map(Number))].filter((i) => Number.isInteger(i) && q.options[i]);
  await updateQuote(q.id, { status: "accepted", signName: name, signedAt: new Date(), picked });
  revalidatePath(`/quote/${q.token}`);
  return {};
}

export async function payStage(_: FormState, form: FormData): Promise<FormState> {
  const [t, q, b] = await Promise.all([getT(), quoteByToken(String(form.get("token") ?? "")), getBusiness()]);
  const stage = Number(form.get("stage")), method = String(form.get("method")), txn = String(form.get("txn") ?? "").trim().slice(0, 60);
  if (!q || q.status !== "accepted" || !Number.isInteger(stage) || stage < 0 || stage >= q.stagesDone || !q.stagePct[stage] || !payAccounts(b).some((a) => a.id === method)) return { error: t("This payment isn't open right now.", "یہ ادائیگی ابھی نہیں ہو سکتی۔") };
  if (txn.length < 5) return { error: t("Please enter the transaction ID.", "براہ کرم ٹرانزیکشن آئی ڈی لکھیں۔") };
  const p = paid(await quotePayments(q.id), stage), due = quoteTotals(q).stages[stage] - p.received - p.claimed;
  if (due <= 0) return {};
  await addPayment({ quoteId: q.id, stage, method, amount: due, txn, by: q.name });
  revalidatePath(`/quote/${q.token}`);
  return {};
}
