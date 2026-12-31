import { rs } from "@/lib/i18n";
import { STAGES, splitStages } from "@/lib/renovate";
import type { T } from "@/lib/i18n";

/** The four payment stages with their amounts. */
export function Stages({ t, total }: { t: T; total: number }) {
  const parts = splitStages(total, STAGES.map((s) => s.pct));
  return (
    <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {STAGES.map((s, i) => (
        <li key={s.en} className={`rounded-xl border p-4 ${i === 0 ? "border-yellow-300 bg-yellow-50" : "border-gray-100 bg-white"}`}>
          <div className="flex items-baseline justify-between gap-2"><b className="text-xl font-extrabold text-gray-900 num">{rs(parts[i], t.lang)}</b><span className={i === 0 ? "pill-brand" : "pill-neutral"}>{s.pct}%</span></div>
          <p className="mt-2 text-sm font-semibold text-gray-900">{t(s.en, s.ur)}</p><p className="text-sm text-gray-600">{t(s.whenEn, s.whenUr)}</p>
        </li>
      ))}
    </ol>
  );
}
