import "server-only";
import { headers } from "next/headers";
/** The site's own address, for links in WhatsApp messages. SITE_URL in .env wins if it is set. */
export async function origin() {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3003";
  return `${h.get("x-forwarded-proto")?.split(",")[0] ?? (/^(localhost|127\.|192\.168\.|10\.)/.test(host) ? "http" : "https")}://${host}`;
}
