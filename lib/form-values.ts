/** What a form action returns: an error message, plus what the person typed so the form can show it again. */
export interface FormState { error?: string; values?: Record<string, string> }

/** The fields typed into a form, so a form with an error doesn't come back empty. */
export function keep(form: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of form) if (typeof v === "string" && k !== "website" && !k.startsWith("$")) out[k] = v.slice(0, 2000);
  return out;
}
