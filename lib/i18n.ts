/** English and Urdu live side by side in the code: t("Book now", "ابھی بک کریں"). */
export type Lang = "en" | "ur";
export type T = ((en: string, ur: string) => string) & { lang: Lang; ur: boolean };

export function makeT(lang: Lang): T {
  const t = ((en: string, ur: string) => (lang === "ur" ? ur : en)) as T;
  t.lang = lang;
  t.ur = lang === "ur";
  return t;
}

export const asLang = (v: unknown): Lang => (v === "ur" ? "ur" : "en");

/** Rs 1,500 in English, 1,500 روپے in Urdu. */
export const rs = (n: number, lang: Lang = "en") => {
  const v = Math.round(n).toLocaleString("en-US");
  return lang === "ur" ? `${v} روپے` : `Rs ${v}`;
};
