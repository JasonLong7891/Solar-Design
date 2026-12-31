import { Languages } from "lucide-react";
import { setLang } from "@/app/actions";
import type { T } from "@/lib/i18n";

export function LangButton({ t, className = "" }: { t: T; className?: string }) {
  return (
    <form action={setLang} className={className}>
      <button name="lang" value={t.ur ? "en" : "ur"} lang={t.ur ? "en" : "ur"} className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-gray-700 transition-colors hover:border-yellow-300 hover:text-yellow-700">
        <Languages className="size-4 text-yellow-600" /><span className={t.ur ? "" : "leading-5"}>{t.ur ? "English" : "اردو"}</span>
      </button>
    </form>
  );
}
