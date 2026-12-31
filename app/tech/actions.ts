"use server";
import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { endTechSession, pinFailed, pinLocked, pinMatches, requireTech, startTechSession } from "@/lib/auth";
import { addPayment, getJob, getPrices, getStaff, jobPayments, jobTotal, paid, updateJob } from "@/lib/data";
import { checksFor, needsTests, testResult } from "@/lib/checks";
import { service } from "@/lib/services";
import { today } from "@/lib/time";
import type { Tests } from "@/lib/schema";

export async function techSignIn(form: FormData) {
  const id = Number(form.get("id")), pin = String(form.get("pin") ?? "").trim(), p = Number.isInteger(id) ? await getStaff(id) : undefined;
  if (pinLocked(id)) redirect("/tech/login?err=locked");
  if (!p?.active || !p.pin || !pinMatches(pin, p.pin)) { if (p) pinFailed(p.id); await new Promise((r) => setTimeout(r, 900)); redirect("/tech/login?err=1"); }
  await startTechSession(p.id);
  redirect("/tech");
}
export async function techSignOut() { await endTechSession(); redirect("/tech/login"); }

/** A technician only ever sees and changes the jobs given to them. */
async function mine(form: FormData) {
  const tech = await requireTech(), job = await getJob(Number(form.get("id")));
  if (!job || job.techId !== tech.id || job.status === "cancelled") redirect("/tech");
  return { tech, job, path: `/tech/job/${job.id}` };
}
const done = (path: string, token: string): never => { revalidatePath(path); revalidatePath(`/job/${token}`); redirect(path); };

export async function setOnWay(form: FormData) {
  const { job, path } = await mine(form), eta = Math.max(5, Math.min(180, Math.round(Number(form.get("eta")) || 30)));
  if (["confirmed", "onway", "new"].includes(job.status)) await updateJob(job.id, { status: "onway", eta, etaAt: new Date() });
  done(path, job.token);
}
export async function setArrived(form: FormData) {
  const { job, path } = await mine(form);
  if (job.status !== "done") await updateJob(job.id, { status: "working" });
  done(path, job.token);
}
export async function tick(form: FormData) {
  const { job, path } = await mine(form), id = String(form.get("check"));
  if (job.status === "working" && checksFor(job.items).some((c) => c.id === id)) await updateJob(job.id, { checks: job.checks.includes(id) ? job.checks.filter((c) => c !== id) : [...job.checks, id] });
  done(path, job.token);
}
export async function addExtra(form: FormData) {
  const { job, path } = await mine(form), s = service(String(form.get("service") ?? "")), prices = await getPrices();
  const custom = String(form.get("name") ?? "").trim().slice(0, 120), price = Math.round(Number(String(form.get("price") ?? "").replace(/,/g, "")));
  const name = custom || (s ? (job.lang === "ur" ? s.ur : s.en) : ""), cost = price > 0 ? price : s ? prices[s.id] : 0;
  if (job.status !== "working" || !name || !(cost > 0 && cost <= 5_000_000)) redirect(`${path}?err=extra`);
  await updateJob(job.id, { extras: [...job.extras, { id: randomBytes(5).toString("hex"), name, price: cost, status: "asked" }] });
  done(path, job.token);
}
/** The customer answers on the technician's phone, or the technician takes the extra back. */
export async function settleExtra(form: FormData) {
  const { job, path } = await mine(form), id = String(form.get("extra")), a = String(form.get("answer"));
  if (job.status === "working") await updateJob(job.id, { extras: a === "remove" ? job.extras.filter((e) => e.id !== id || e.status !== "asked") : job.extras.map((e) => (e.id === id && e.status === "asked" ? { ...e, status: a === "yes" ? "yes" as const : "no" as const } : e)) });
  done(path, job.token);
}
export async function finishJob(form: FormData) {
  const { job, tech, path } = await mine(form);
  if (job.status !== "working") redirect(path);
  const note = String(form.get("officeNote") ?? "").trim().slice(0, 1500);
  const officeNotes = note ? `${job.officeNotes ? `${job.officeNotes}\n` : ""}${tech.name}: ${note}` : job.officeNotes;
  if (job.kind !== "repair") { await updateJob(job.id, { status: "done", doneOn: today(), officeNotes }); done(path, job.token); }
  const read = (k: string) => { const s = String(form.get(k) ?? "").trim(), n = Number(s); return s && Number.isFinite(n) && n >= 0 && n < 1e6 ? n : undefined; };
  const tests: Tests = { insulation: read("insulation"), earth: read("earth"), trip: read("trip"), note: String(form.get("testNote") ?? "").trim().slice(0, 300) || undefined };
  const signName = String(form.get("signName") ?? "").trim().slice(0, 80), path0 = String(form.get("signPath") ?? "");
  const signPath = /^[ML\d. ]*$/.test(path0) ? path0.slice(0, 12_000) : "";
  if (checksFor(job.items).some((c) => !job.checks.includes(c.id))) redirect(`${path}?err=checks`);
  if (job.extras.some((e) => e.status === "asked")) redirect(`${path}?err=asked`);
  if (needsTests(job.items) && !testResult(tests).ok && !tests.note) { await updateJob(job.id, { tests }); redirect(`${path}?err=tests`); }
  if (signName.length < 2 || !signPath) { await updateJob(job.id, { tests }); redirect(`${path}?err=sign`); }
  await updateJob(job.id, { status: "done", doneOn: today(), tests, signName, signPath, officeNotes });
  done(path, job.token);
}
export async function cashReceived(form: FormData) {
  const { job, tech, path } = await mine(form);
  const p = paid(await jobPayments(job.id)), due = jobTotal(job) - p.received - p.claimed, amount = Math.round(Number(String(form.get("amount") ?? "").replace(/,/g, "")));
  if (job.status === "done" && amount > 0 && amount <= due) await addPayment({ jobId: job.id, method: "cash", amount, status: "received", by: tech.name });
  revalidatePath("/admin", "layout");
  done(path, job.token);
}
