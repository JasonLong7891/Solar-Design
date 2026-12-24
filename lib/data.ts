import "server-only";
import { desc, eq, sql } from "drizzle-orm";
import { DEFAULT_RATES, cleanRates, type SolarRates } from "./solar";
import { db } from "./db";
import { settings, solarRequests } from "./schema";

export type NewRequest = typeof solarRequests.$inferInsert;
export const STATUSES = ["new", "contacted", "surveyed", "quoted", "installed", "cancelled"] as const;

export async function addRequest(r: NewRequest) {
  const [row] = await db.insert(solarRequests).values(r).returning({ id: solarRequests.id });
  return row.id;
}

export async function listRequests(status?: string) {
  const where = status && (STATUSES as readonly string[]).includes(status) ? eq(solarRequests.status, status) : undefined;
  return db.select().from(solarRequests).where(where).orderBy(desc(solarRequests.createdAt)).limit(300);
}

export async function requestCounts() {
  const rows = await db.select({ status: solarRequests.status, n: sql<number>`count(*)`.mapWith(Number) }).from(solarRequests).groupBy(solarRequests.status);
  return Object.fromEntries(rows.map((r) => [r.status, r.n])) as Record<string, number>;
}

export async function updateRequest(id: number, patch: { status?: string; notes?: string }) {
  const set: Partial<NewRequest> = {};
  if (patch.status && (STATUSES as readonly string[]).includes(patch.status)) set.status = patch.status;
  if (typeof patch.notes === "string") set.notes = patch.notes.slice(0, 2000);
  if (Object.keys(set).length) await db.update(solarRequests).set(set).where(eq(solarRequests.id, id));
}

/** Prices used in quotes: the ones saved in the admin, or the defaults. Falls back to defaults if the database is down. */
export async function getRates(): Promise<SolarRates> {
  try {
    const [row] = await db.select().from(settings).where(eq(settings.key, "rates"));
    return row ? cleanRates(row.value) : DEFAULT_RATES;
  } catch { return DEFAULT_RATES; }
}

export async function saveRates(r: SolarRates) {
  const value = cleanRates(r);
  await db.insert(settings).values({ key: "rates", value }).onConflictDoUpdate({ target: settings.key, set: { value, updatedAt: new Date() } });
}
