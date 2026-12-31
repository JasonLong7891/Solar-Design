import { rs, type T } from "@/lib/i18n";
/** Rs 900, or "from Rs 900" / "900 روپے سے" for prices the technician confirms on site. */
export function Price({ t, n, from, small = "text-sm font-medium text-gray-500" }: { t: T; n: number; from?: boolean; small?: string }) {
  return <>{from && !t.ur && <span className={small}>from </span>}{rs(n, t.lang)}{from && t.ur && <span className={small}> سے</span>}</>;
}
