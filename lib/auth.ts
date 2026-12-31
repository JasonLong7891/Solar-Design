import "server-only";
import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getStaff } from "./data";

/**
 * The office is protected by one password, ADMIN_PASSWORD in .env. Technicians use their own PIN.
 * Signing in sets a cookie signed with SESSION_SECRET that lasts 12 hours.
 */
const OFFICE = "sanwar_office", TECH = "sanwar_tech";
const HOURS = 12;

const secret = () => process.env.SESSION_SECRET || "";
const sign = (v: string) => createHmac("sha256", secret()).update(v).digest("base64url");
const same = (a: string, b: string) => {
  const x = createHash("sha256").update(a).digest(), y = createHash("sha256").update(b).digest();
  return timingSafeEqual(x, y);
};
const ready = () => secret().length >= 16;
export const adminConfigured = () => !!process.env.ADMIN_PASSWORD && ready();
export const passwordMatches = (pw: string) => adminConfigured() && same(pw, process.env.ADMIN_PASSWORD!);

async function start(cookie: string, who: string) {
  const body = `${cookie}|${who}|${Date.now() + HOURS * 3600_000}`;
  (await cookies()).set(cookie, `${Buffer.from(body).toString("base64url")}.${sign(body)}`, {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: HOURS * 3600,
    secure: process.env.NODE_ENV === "production" && process.env.COOKIE_SECURE !== "false",
  });
}
async function read(cookie: string): Promise<string | null> {
  if (!ready()) return null;
  const [b, sig] = ((await cookies()).get(cookie)?.value ?? "").split(".");
  if (!b || !sig) return null;
  const body = Buffer.from(b, "base64url").toString();
  const [name, who, exp] = body.split("|");
  return name === cookie && same(sig, sign(body)) && Number(exp) > Date.now() ? who : null;
}

export const startAdminSession = () => start(OFFICE, "office");
export const endAdminSession = async () => { (await cookies()).delete(OFFICE); };
export const isAdmin = async () => adminConfigured() && (await read(OFFICE)) === "office";
export async function requireAdmin() { if (!(await isAdmin())) redirect("/admin/login"); }

// ---------- technicians ----------
export function hashPin(pin: string) { const salt = randomBytes(12).toString("base64url"); return `${salt}.${scryptSync(pin, salt, 32).toString("base64url")}`; }
export function pinMatches(pin: string, stored: string) {
  const [salt, hash] = stored.split(".");
  return !!salt && !!hash && same(scryptSync(pin, salt, 32).toString("base64url"), hash);
}
/** Five wrong PINs lock that technician out for 15 minutes. */
const wrong = new Map<number, { n: number; until: number }>();
export const pinLocked = (id: number) => (wrong.get(id)?.until ?? 0) > Date.now();
export function pinFailed(id: number) {
  const w = wrong.get(id); const n = w && w.until <= Date.now() && w.n >= 5 ? 1 : (w?.n ?? 0) + 1;
  wrong.set(id, { n, until: n >= 5 ? Date.now() + 15 * 60_000 : 0 });
}
export async function startTechSession(id: number) { wrong.delete(id); await start(TECH, String(id)); }
export const endTechSession = async () => { (await cookies()).delete(TECH); };
/** The signed-in technician. Someone switched off in the office is signed out at once. */
export async function currentTech() {
  const who = await read(TECH);
  const s = who ? await getStaff(Number(who)) : undefined;
  return s?.active ? s : null;
}
export async function requireTech() { return (await currentTech()) ?? redirect("/tech/login"); }
