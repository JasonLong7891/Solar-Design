"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { requireAdmin, hashPin } from "@/lib/auth";
import { db } from "@/lib/db";
import { staff, stock } from "@/lib/schema";
import { STATUSES, addPayment, addQuote, getJob, getQuote, getStaff, jobsOn, saveBusiness, savePrices, setPayment, updateJob, updateQuote, type NewJob } from "@/lib/data";
import { DEFAULT_PRICES } from "@/lib/services";
import { asLang } from "@/lib/i18n";
import { isMethod } from "@/lib/business";
import { mobile } from "@/lib/phone";
import { SLOTS, isDate, today } from "@/lib/time";

const str = (f: FormData, k: string, max = 200) => String(f.get(k) ?? "").trim().slice(0, max);
const int = (f: FormData, k: string) => { const n = Math.round(Number(str(f, k).replace(/,/g, ""))); return Number.isFinite(n) ? n : NaN; };
const back = (path: string, msg: string): never => redirect(`${path}${path.includes("?") ? "&" : "?"}ok=${encodeURIComponent(msg)}`);
const fail = (path: string, msg: string): never => redirect(`${path}${path.includes("?") ? "&" : "?"}err=${encodeURIComponent(msg)}`);

/** Gives a job to someone at a time. New bookings become confirmed. */
export async function assignJob(form: FormData) {
  await requireAdmin();
  const id = int(form, "id"), techId = int(form, "techId"), date = str(form, "date"), slot = int(form, "slot"), from = str(form, "from") === "job" ? `/admin/jobs/${id}` : `/admin?date=${date}&job=${id}`;
  const [job, person] = await Promise.all([getJob(id), getStaff(techId)]);
  if (!job || !person || !isDate(date) || !SLOTS[slot]) return fail("/admin", "Choose a person, a day and a time.");
  const clash = (await jobsOn(date)).find((j) => j.techId === techId && j.slot === slot && j.id !== id);
  if (clash) return fail(from, `${person.name} already has a job at that time.`);
  await updateJob(id, { techId, date, slot, ...(job.status === "new" ? { status: "confirmed" } : {}) });
  revalidatePath("/admin", "layout");
  back(from, `Given to ${person.name}. Now send the confirmation on WhatsApp.`);
}

export async function saveJob(form: FormData) {
  await requireAdmin();
  const id = int(form, "id"), job = await getJob(id);
  if (!job) redirect("/admin/jobs");
  const status = str(form, "status"), set: Partial<NewJob> = { officeNotes: str(form, "officeNotes", 2000), reviewShown: form.get("reviewShown") === "on" };
  if ((STATUSES as readonly string[]).includes(status) && status !== job.status) { set.status = status; if (status === "done") set.doneOn = job.doneOn ?? today(); }
  if (form.get("unassign") === "on") Object.assign(set, { techId: null });
  await updateJob(id, set);
  revalidatePath("/admin", "layout");
  back(`/admin/jobs/${id}`, "Saved");
}

/** Records money the office received itself, for a job or a quote stage. */
export async function recordPayment(form: FormData) {
  await requireAdmin();
  const jobId = int(form, "jobId"), quoteId = int(form, "quoteId"), stage = int(form, "stage"), amount = int(form, "amount"), method = str(form, "method");
  const path = quoteId ? `/admin/quotes/${quoteId}` : `/admin/jobs/${jobId}`;
  if (!(amount > 0 && amount <= 50_000_000) || !isMethod(method)) return fail(path, "Enter an amount and how it was paid.");
  if (quoteId ? !(await getQuote(quoteId)) : !(await getJob(jobId))) redirect("/admin");
  await addPayment({ jobId: quoteId ? null : jobId, quoteId: quoteId || null, stage: quoteId && stage >= 0 ? stage : null, method, amount, txn: str(form, "txn", 60), status: "received", by: "Office" });
  revalidatePath("/admin", "layout");
  back(path, "Payment recorded");
}
export async function checkPayment(form: FormData) {
  await requireAdmin();
  const id = int(form, "id"), ok = form.get("answer") === "yes";
  await setPayment(id, ok ? "received" : "rejected");
  revalidatePath("/admin", "layout");
  back("/admin/payments", ok ? "Marked as received" : "Marked as not received");
}

// ---------- quotes ----------
export async function saveQuote(form: FormData) {
  await requireAdmin();
  const id = int(form, "id"), jobId = int(form, "jobId"), here = id ? `/admin/quotes/${id}` : `/admin/quotes/new${jobId ? `?job=${jobId}` : ""}`;
  const phone = mobile(str(form, "phone", 32)), title = str(form, "title", 120), name = str(form, "name", 80);
  const names = form.getAll("lineName").map(String), qtys = form.getAll("lineQty").map(Number), prices = form.getAll("linePrice").map((x) => Number(String(x).replace(/,/g, "")));
  const lines = names.map((n, i) => ({ name: n.trim().slice(0, 200), qty: Math.max(1, Math.min(10_000, Math.round(qtys[i]) || 1)), price: Math.max(0, Math.min(50_000_000, Math.round(prices[i]) || 0)) })).filter((l) => l.name && l.price > 0).slice(0, 60);
  const oNames = form.getAll("optName").map(String), oPrices = form.getAll("optPrice").map((x) => Number(String(x).replace(/,/g, "")));
  const options = oNames.map((n, i) => ({ name: n.trim().slice(0, 200), price: Math.max(0, Math.round(oPrices[i]) || 0) })).filter((o) => o.name && o.price > 0).slice(0, 20);
  const stagePct = form.getAll("stage").map((x) => Math.round(Number(x)));
  if (!name || !title || !phone) return fail(here, "Enter the customer's name, a mobile number and a title.");
  if (!lines.length) return fail(here, "Add at least one line with a price.");
  if (stagePct.some((p) => !(p > 0)) || stagePct.reduce((a, b) => a + b, 0) !== 100) return fail(here, "The payment stages must add up to 100%.");
  const validUntil = str(form, "validUntil"), startOn = str(form, "startOn"), techId = int(form, "techId");
  if (!isDate(validUntil)) return fail(here, "Choose the date the quote is valid until.");
  const row = { name, phone, title, lines, options, stagePct, validUntil, lang: asLang(form.get("lang")), address: str(form, "address", 300), taxPct: Math.max(0, Math.min(30, int(form, "taxPct") || 0)), startOn: isDate(startOn) ? startOn : null, days: Math.max(1, Math.min(120, int(form, "days") || 7)), techId: techId > 0 ? techId : null, excluded: str(form, "excluded", 1000), jobId: jobId > 0 ? jobId : null };
  let quoteId = id;
  if (id) {
    const q = await getQuote(id);
    if (!q || q.status !== "sent") return fail(here, "An accepted quote can't be changed. Make a new one for extra work.");
    await updateQuote(id, row);
  } else quoteId = (await addQuote(row)).id;
  revalidatePath("/admin", "layout");
  back(`/admin/quotes/${quoteId}`, "Quote saved. Send it on WhatsApp.");
}
/** Plan an accepted project, open the next payment stage, or close the quote. */
export async function updateProject(form: FormData) {
  await requireAdmin();
  const id = int(form, "id"), q = await getQuote(id), act = str(form, "act");
  if (!q) redirect("/admin/quotes");
  const path = `/admin/quotes/${id}`;
  if (act === "stage" && q.status === "accepted" && q.stagesDone < q.stagePct.length) { await updateQuote(id, { stagesDone: q.stagesDone + 1 }); revalidatePath("/admin", "layout"); back(path, "Stage finished. Send the customer the payment message."); }
  if (act === "finish" && q.status === "accepted") { await updateQuote(id, { status: "finished", stagesDone: q.stagePct.length }); revalidatePath("/admin", "layout"); back(path, "Project finished"); }
  if (act === "decline" && q.status === "sent") { await updateQuote(id, { status: "declined" }); back(path, "Quote closed"); }
  if (act === "plan") { const startOn = str(form, "startOn"), techId = int(form, "techId"); await updateQuote(id, { startOn: isDate(startOn) ? startOn : null, days: Math.max(1, Math.min(120, int(form, "days") || q.days)), techId: techId > 0 ? techId : null }); revalidatePath("/admin", "layout"); back(path, "Dates saved"); }
  redirect(path);
}

// ---------- prices, team, settings, stock ----------
export async function savePriceList(form: FormData) {
  await requireAdmin();
  if (form.get("reset")) await savePrices(DEFAULT_PRICES);
  else await savePrices(Object.fromEntries(Object.keys(DEFAULT_PRICES).map((k) => [k, int(form, k)])));
  revalidatePath("/", "layout");
  back("/admin/prices", "Prices saved. The site shows them now.");
}
export async function saveSettings(form: FormData) {
  await requireAdmin();
  const o = Object.fromEntries([...form].filter(([k]) => !k.startsWith("$")).map(([k, v]) => [k, String(v)]));
  for (const k of ["phone", "whatsapp"]) if (o[k]) { const m = mobile(o[k]); if (!m && k === "whatsapp") return fail("/admin/settings", "The WhatsApp number must be a Pakistani mobile number."); o[k] = m ?? o[k].replace(/\D/g, "").replace(/^0/, "92"); }
  if (o.iban) { o.iban = o.iban.toUpperCase().replace(/\s/g, ""); if (!/^PK\d{2}[A-Z]{4}\d{16}$/.test(o.iban)) return fail("/admin/settings", "The IBAN should look like PK36SCBL0000001123456702 (24 characters)."); }
  await saveBusiness(o);
  revalidatePath("/", "layout");
  back("/admin/settings", "Settings saved");
}
export async function savePerson(form: FormData) {
  await requireAdmin();
  const id = int(form, "id"), name = str(form, "name", 60), pin = str(form, "pin", 8);
  if (name.length < 2) return fail("/admin/settings", "Enter the person's name.");
  if (pin && !/^\d{4,8}$/.test(pin)) return fail("/admin/settings", "The PIN must be 4 to 8 digits.");
  if (!id && !pin) return fail("/admin/settings", "Set a PIN so they can sign in at /tech.");
  const row = { name, role: str(form, "role") === "engineer" ? "engineer" : "technician", phone: mobile(str(form, "phone", 32)) ?? "", idNo: str(form, "idNo", 30), ...(pin ? { pin: hashPin(pin) } : {}) };
  if (id) await db.update(staff).set({ ...row, active: form.get("active") === "on" }).where(eq(staff.id, id)); else await db.insert(staff).values(row);
  revalidatePath("/admin", "layout");
  back("/admin/settings", `${name} saved`);
}
export async function saveStock(form: FormData) {
  await requireAdmin();
  const id = int(form, "id"), act = str(form, "act");
  if (act === "delete" && id) await db.delete(stock).where(eq(stock.id, id));
  else {
    const name = str(form, "name", 100), row = { name, unit: str(form, "unit", 20), qty: Math.max(0, int(form, "qty") || 0), min: Math.max(0, int(form, "min") || 0) };
    if (!name) return fail("/admin/stock", "Enter the part's name.");
    if (id) await db.update(stock).set(row).where(eq(stock.id, id)); else await db.insert(stock).values(row);
  }
  back("/admin/stock", act === "delete" ? "Removed" : "Saved");
}
