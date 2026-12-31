import "server-only";
import { randomBytes } from "node:crypto";
import { and, asc, desc, eq, gte, inArray, isNotNull, lte, ne, sql } from "drizzle-orm";
import { db } from "./db";
import { jobs, payments, quotes, settings, staff, stock, type Extra } from "./schema";
import { cleanBusiness, DEFAULT_BUSINESS, type Business } from "./business";
import { cleanPrices, DEFAULT_PRICES, itemsTotal, type Prices } from "./services";
import { splitStages } from "./renovate";
import { SLOTS, projectDays, slotPassed } from "./time";

export type Job = typeof jobs.$inferSelect;
export type NewJob = typeof jobs.$inferInsert;
export type Staff = typeof staff.$inferSelect;
export type Quote = typeof quotes.$inferSelect;
export type Payment = typeof payments.$inferSelect;

export const STATUSES = ["new", "confirmed", "onway", "working", "done", "cancelled"] as const;
export const STATUS_NAME: Record<string, string> = { new: "New", confirmed: "Confirmed", onway: "On the way", working: "Working", done: "Done", cancelled: "Cancelled" };

/** A private link that can't be guessed. */
export const newToken = () => randomBytes(15).toString("base64url");
export const jobRef = (id: number) => `S-${1000 + id}`;
export const quoteRef = (id: number) => `Q-${1000 + id}`;

// ---------- settings ----------
async function setting(key: string) { return (await db.select().from(settings).where(eq(settings.key, key)))[0]?.value; }
async function saveSetting(key: string, value: unknown) {
  await db.insert(settings).values({ key, value }).onConflictDoUpdate({ target: settings.key, set: { value, updatedAt: new Date() } });
}
/** Falls back to the defaults if the database is down, so the public pages still open. */
export async function getPrices(): Promise<Prices> { try { return cleanPrices(await setting("prices")); } catch { return DEFAULT_PRICES; } }
export const savePrices = (p: unknown) => saveSetting("prices", cleanPrices(p));
export async function getBusiness(): Promise<Business> { try { return cleanBusiness(await setting("business")); } catch { return DEFAULT_BUSINESS; } }
export const saveBusiness = (b: unknown) => saveSetting("business", cleanBusiness(b));

// ---------- team ----------
export const listStaff = (activeOnly = false) => db.select().from(staff).where(activeOnly ? eq(staff.active, true) : undefined).orderBy(desc(staff.active), desc(staff.role), asc(staff.id));
export const getStaff = async (id: number) => (await db.select().from(staff).where(eq(staff.id, id)))[0];

// ---------- free time ----------
/** Until you add your team in the office, the site assumes this many technicians. */
const DEFAULT_TEAM = 2;

export interface Day { date: string; full: boolean[] }
/**
 * For each day, which windows are full. Repairs need a free technician; kitchen, bathroom and business visits need a
 * free engineer (or a technician, if the team has no engineer). People on a project that day don't count.
 */
export async function availability(dates: string[], want: "repair" | "visit" = "repair", now = new Date()): Promise<Day[]> {
  if (!dates.length) return [];
  const [team, booked, projects] = await Promise.all([
    listStaff(true),
    db.select({ date: jobs.date, slot: jobs.slot, visit: sql<boolean>`${jobs.kind} <> 'repair'`, n: sql<number>`count(*)`.mapWith(Number) }).from(jobs)
      .where(and(gte(jobs.date, dates[0]), lte(jobs.date, dates[dates.length - 1]), isNotNull(jobs.slot), ne(jobs.status, "cancelled"))).groupBy(jobs.date, jobs.slot, sql`${jobs.kind} <> 'repair'`),
    activeProjects(),
  ]);
  const engineers = team.filter((s) => s.role === "engineer"), split = engineers.length > 0;
  const people = split && want === "visit" ? engineers : team.filter((s) => s.role === "technician");
  return dates.map((date) => {
    const away = new Set(projects.filter((p) => p.techId && people.some((t) => t.id === p.techId) && p.dates.includes(date)).map((p) => p.techId));
    const free = (team.length ? people.length : DEFAULT_TEAM) - away.size;
    const taken = (slot: number) => booked.filter((b) => b.date === date && b.slot === slot && (!split || b.visit === (want === "visit"))).reduce((a, b) => a + b.n, 0);
    return { date, full: SLOTS.map((_, slot) => slotPassed(date, slot, now) || taken(slot) >= free) };
  });
}

// ---------- jobs ----------
export async function addJob(j: Omit<NewJob, "token">) {
  const [row] = await db.insert(jobs).values({ ...j, token: newToken() }).returning();
  return row;
}
export const jobByToken = async (token: string) => (token.length < 16 ? undefined : (await db.select().from(jobs).where(eq(jobs.token, token)))[0]);
export const getJob = async (id: number) => (Number.isInteger(id) ? (await db.select().from(jobs).where(eq(jobs.id, id)))[0] : undefined);
/** Finds a job from its number and the phone it was booked with. */
export async function findJob(ref: string, phone: string) {
  const id = Number(ref.replace(/\D/g, "")) - 1000;
  if (!Number.isInteger(id) || id < 1) return undefined;
  return (await db.select().from(jobs).where(and(eq(jobs.id, id), eq(jobs.phone, phone))))[0];
}
export const updateJob = (id: number, set: Partial<NewJob>) => db.update(jobs).set(set).where(eq(jobs.id, id));
export const jobsOn = (date: string) => db.select().from(jobs).where(and(eq(jobs.date, date), ne(jobs.status, "cancelled"))).orderBy(asc(jobs.slot), asc(jobs.id));
export const jobsFor = (techId: number, date: string) => db.select().from(jobs).where(and(eq(jobs.techId, techId), eq(jobs.date, date), ne(jobs.status, "cancelled"))).orderBy(asc(jobs.slot), asc(jobs.id));
/** Bookings nobody has been given yet. */
export const waitingJobs = () => db.select().from(jobs).where(and(sql`${jobs.techId} is null`, inArray(jobs.status, ["new", "confirmed"]))).orderBy(asc(jobs.date), asc(jobs.slot), asc(jobs.id)).limit(60);
export async function listJobs(status?: string, q?: string) {
  const s = (STATUSES as readonly string[]).includes(status ?? "") ? eq(jobs.status, status!) : undefined;
  const like = q ? `%${q.replace(/[%_\\]/g, "")}%` : "";
  const digits = q?.replace(/\D/g, "").replace(/^0/, "") ?? "";
  const num = /^s?-?1\d{3,}$/i.test(q ?? "") ? Number(digits) - 1000 : -1;
  const m = q ? sql`(${jobs.name} ilike ${like} or ${jobs.address} ilike ${like} or ${jobs.id} = ${num} ${digits.length >= 4 ? sql`or ${jobs.phone} like ${`%${digits}%`}` : sql``})` : undefined;
  return db.select().from(jobs).where(and(s, m)).orderBy(desc(jobs.id)).limit(200);
}
export async function jobCounts() {
  const rows = await db.select({ status: jobs.status, n: sql<number>`count(*)`.mapWith(Number) }).from(jobs).groupBy(jobs.status);
  return Object.fromEntries(rows.map((r) => [r.status, r.n])) as Record<string, number>;
}
export const shownReviews = async () => { try { return await db.select().from(jobs).where(and(eq(jobs.reviewShown, true), isNotNull(jobs.rating))).orderBy(desc(jobs.doneOn)).limit(6); } catch { return []; } };

export const approvedExtras = (extras: Extra[]) => extras.filter((e) => e.status === "yes").reduce((a, e) => a + e.price, 0);
export const jobTotal = (j: Pick<Job, "items" | "extras">) => itemsTotal(j.items) + approvedExtras(j.extras);

// ---------- quotes ----------
export const quoteByToken = async (token: string) => (token.length < 16 ? undefined : (await db.select().from(quotes).where(eq(quotes.token, token)))[0]);
export const getQuote = async (id: number) => (Number.isInteger(id) ? (await db.select().from(quotes).where(eq(quotes.id, id)))[0] : undefined);
export const listQuotes = () => db.select().from(quotes).orderBy(desc(quotes.id)).limit(200);
export const quotesForJob = (jobId: number) => db.select().from(quotes).where(eq(quotes.jobId, jobId)).orderBy(desc(quotes.id));
export async function addQuote(q: Omit<typeof quotes.$inferInsert, "token">) {
  const [row] = await db.insert(quotes).values({ ...q, token: newToken() }).returning();
  return row;
}
export const updateQuote = (id: number, set: Partial<typeof quotes.$inferInsert>) => db.update(quotes).set(set).where(eq(quotes.id, id));

export function quoteTotals(q: Pick<Quote, "lines" | "options" | "picked" | "taxPct" | "stagePct">, picked: number[] = q.picked) {
  const base = q.lines.reduce((a, l) => a + l.qty * l.price, 0);
  const extra = q.options.reduce((a, o, i) => a + (picked.includes(i) ? o.price : 0), 0);
  const tax = Math.round(((base + extra) * q.taxPct) / 100);
  const total = base + extra + tax;
  return { base, extra, tax, total, stages: splitStages(total, q.stagePct) };
}

/** Accepted quotes that still have work to do, with the days they take. */
export async function activeProjects() {
  const rows = await db.select().from(quotes).where(and(eq(quotes.status, "accepted"), isNotNull(quotes.startOn)));
  return rows.map((q) => ({ ...q, dates: projectDays(q.startOn!, q.days) }));
}

// ---------- payments ----------
export const jobPayments = (jobId: number) => db.select().from(payments).where(eq(payments.jobId, jobId)).orderBy(asc(payments.id));
export const quotePayments = (quoteId: number) => db.select().from(payments).where(eq(payments.quoteId, quoteId)).orderBy(asc(payments.id));
export const addPayment = (p: typeof payments.$inferInsert) => db.insert(payments).values(p);
export const setPayment = (id: number, status: "received" | "rejected") => db.update(payments).set({ status }).where(eq(payments.id, id));
export const listPayments = () => db.select().from(payments).orderBy(sql`${payments.status} = 'claimed' desc`, desc(payments.id)).limit(200);
export const claimedCount = async () => (await db.select({ n: sql<number>`count(*)`.mapWith(Number) }).from(payments).where(eq(payments.status, "claimed")))[0].n;
/** What has come in and what customers say they sent. */
export function paid(list: Payment[], stage?: number) {
  const mine = list.filter((p) => stage === undefined || p.stage === stage);
  const sum = (s: string) => mine.filter((p) => p.status === s).reduce((a, p) => a + p.amount, 0);
  return { received: sum("received"), claimed: sum("claimed") };
}

// ---------- van stock ----------
export const listStock = () => db.select().from(stock).orderBy(sql`${stock.qty} < ${stock.min} desc`, asc(stock.name));
