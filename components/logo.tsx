import Link from "next/link";
import { House, Zap } from "lucide-react";
import { SITE } from "@/lib/site";
import type { T } from "@/lib/i18n";

export function Logo({ t }: { t: T }) {
  return (
    <Link href="/" className="group flex items-center gap-2.5" aria-label={`${SITE.name} home`}>
      <span className="relative grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-yellow-400 to-orange-500 text-white shadow-md transition-transform duration-500 group-hover:-rotate-6">
        <House className="size-6" strokeWidth={2.2} /><Zap className="absolute bottom-[9px] size-2.5 fill-white" />
      </span>
      <span className="whitespace-nowrap leading-none">
        <b className="block text-xl font-extrabold tracking-tighter text-gradient">{t(SITE.name, SITE.nameUr)}</b>
        {!t.ur && <span className="hidden text-[10.5px] font-medium text-gray-500 sm:block">{SITE.tagline}</span>}
      </span>
    </Link>
  );
}
