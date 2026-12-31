"use server";
import { revalidatePath } from "next/cache";
import { getT } from "@/lib/lang";
import type { FormState } from "@/lib/form-values";
import { addPayment, getBusiness, jobByToken, jobPayments, jobTotal, paid, updateJob } from "@/lib/data";
import { payAccounts } from "@/lib/business";

const find = (form: FormData) => jobByToken(String(form.get("token") ?? ""));

/** The customer says yes or no to extra work. */
export async function answerExtra(form: FormData) {
  const job = await find(form);
  if (!job || job.status === "done" || job.status === "cancelled") return;
  const id = String(form.get("extra")), yes = form.get("answer") === "yes";
  await updateJob(job.id, { extras: job.extras.map((e) => (e.id === id && e.status === "asked" ? { ...e, status: yes ? "yes" as const : "no" as const } : e)) });
  revalidatePath(`/job/${job.token}`);
}

export async function payJob(_: FormState, form: FormData): Promise<FormState> {
  const [t, job, b] = await Promise.all([getT(), find(form), getBusiness()]);
  const method = String(form.get("method")), txn = String(form.get("txn") ?? "").trim().slice(0, 60);
  if (!job || job.status !== "done" || !payAccounts(b).some((a) => a.id === method)) return { error: t("This bill can't be paid right now.", "ابھی اس بل کی ادائیگی نہیں ہو سکتی۔") };
  if (txn.length < 5) return { error: t("Please enter the transaction ID.", "براہ کرم ٹرانزیکشن آئی ڈی لکھیں۔") };
  const p = paid(await jobPayments(job.id)), due = jobTotal(job) - p.received - p.claimed;
  if (due <= 0) return {};
  await addPayment({ jobId: job.id, method, amount: due, txn, by: job.name });
  revalidatePath(`/job/${job.token}`);
  return {};
}

export async function rate(form: FormData) {
  const job = await find(form), n = Number(form.get("rating"));
  if (!job || job.status !== "done" || !(n >= 1 && n <= 5)) return;
  await updateJob(job.id, { rating: Math.round(n), review: String(form.get("review") ?? "").trim().slice(0, 600), reviewShown: false });
  revalidatePath(`/job/${job.token}`);
}
