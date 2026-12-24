import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

/**
 * The admin is protected by one password, ADMIN_PASSWORD in .env. Signing in sets a cookie signed with
 * SESSION_SECRET that lasts 12 hours.
 */
const COOKIE = "solar_admin";
const HOURS = 12;

const secret = () => process.env.SESSION_SECRET || "";
const sign = (v: string) => createHmac("sha256", secret()).update(v).digest("base64url");
const same = (a: string, b: string) => {
  const x = createHash("sha256").update(a).digest(), y = createHash("sha256").update(b).digest();
  return timingSafeEqual(x, y);
};

export const adminConfigured = () => !!process.env.ADMIN_PASSWORD && secret().length >= 16;

export function passwordMatches(pw: string) {
  return adminConfigured() && same(pw, process.env.ADMIN_PASSWORD!);
}

export async function startAdminSession() {
  const exp = String(Date.now() + HOURS * 3600_000);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp)}`, {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: HOURS * 3600,
    secure: process.env.NODE_ENV === "production" && process.env.COOKIE_SECURE !== "false",
  });
}

export async function endAdminSession() { (await cookies()).delete(COOKIE); }

export async function isAdmin() {
  if (!adminConfigured()) return false;
  const v = (await cookies()).get(COOKIE)?.value ?? "";
  const [exp, sig] = v.split(".");
  return !!exp && !!sig && Number(exp) > Date.now() && same(sig, sign(exp));
}

export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
