/** Chosen jobs in a link: /book?c=fan_install:2,socket:1 */
export type Cart = Record<string, number>;
export const cartLink = (c: Cart) => Object.entries(c).filter(([, n]) => n > 0).map(([k, n]) => `${k}:${n}`).join(",");
export function readCart(s: unknown): Cart {
  const out: Cart = {};
  if (typeof s === "string") for (const p of s.slice(0, 1000).split(",")) { const [k, n] = p.split(":"); const q = Math.floor(Number(n ?? 1)); if (/^[a-z_]+$/.test(k) && q > 0) out[k] = Math.min(q, 20); }
  return out;
}
