/** Contact, licence and payment details, set in the office under Team & settings. Empty ones are hidden on the site. */
export interface Business {
  phone: string; whatsapp: string; address: string; hours: string;
  licence: string; ntn: string;
  jazzcashName: string; jazzcash: string; easypaisaName: string; easypaisa: string;
  bankName: string; bankTitle: string; iban: string;
  repairWarrantyMonths: number; projectWarrantyMonths: number;
}
export const DEFAULT_BUSINESS: Business = {
  phone: "", whatsapp: "", address: "", hours: "9 am – 6 pm",
  licence: "", ntn: "", jazzcashName: "", jazzcash: "", easypaisaName: "", easypaisa: "",
  bankName: "", bankTitle: "", iban: "", repairWarrantyMonths: 3, projectWarrantyMonths: 12,
};
export function cleanBusiness(v: unknown): Business {
  const out = { ...DEFAULT_BUSINESS } as Record<string, string | number>;
  if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) {
    if (!(k in out)) continue;
    if (typeof out[k] === "number") { const n = Math.round(Number(x)); if (Number.isFinite(n) && n >= 0 && n <= 120) out[k] = n; }
    else if (typeof x === "string") out[k] = x.trim().slice(0, 200);
  }
  return out as unknown as Business;
}

export type Method = "cash" | "jazzcash" | "easypaisa" | "bank";
export const METHODS: { id: Method; en: string; ur: string }[] = [
  { id: "cash", en: "Cash", ur: "نقد" }, { id: "jazzcash", en: "JazzCash", ur: "جاز کیش" },
  { id: "easypaisa", en: "Easypaisa", ur: "ایزی پیسہ" }, { id: "bank", en: "Bank or Raast", ur: "بینک یا راست" },
];
export const isMethod = (v: unknown): v is Method => METHODS.some((m) => m.id === v);
export const methodName = (id: string, ur = false) => { const m = METHODS.find((x) => x.id === id); return m ? (ur ? m.ur : m.en) : id; };
/** Where to send the money, for each method that has been set up. Cash is always possible. */
export function payAccounts(b: Business): { id: Method; title: string; number: string; bank?: string }[] {
  return [
    ...(b.jazzcash ? [{ id: "jazzcash" as const, title: b.jazzcashName, number: b.jazzcash }] : []),
    ...(b.easypaisa ? [{ id: "easypaisa" as const, title: b.easypaisaName, number: b.easypaisa }] : []),
    ...(b.iban ? [{ id: "bank" as const, title: b.bankTitle, number: b.iban, bank: b.bankName }] : []),
  ];
}
/** The ways to pay that are set up, in words: "cash, JazzCash or Easypaisa". */
export function payWords(b: Business, ur = false) {
  const names = [ur ? "نقد" : "cash", ...payAccounts(b).map((a) => (a.id === "bank" ? (ur ? "بینک" : "bank") : methodName(a.id, ur)))];
  const last = names.pop()!;
  return names.length ? `${names.join(ur ? "، " : ", ")} ${ur ? "یا" : "or"} ${last}` : last;
}
