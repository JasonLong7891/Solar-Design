import Link from "next/link";
import { Sun } from "lucide-react";
import { SITE } from "@/lib/site";

export function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-2.5" aria-label={`${SITE.name} home`}>
      <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-yellow-400 to-orange-500 text-white shadow-md transition-transform duration-500 group-hover:rotate-45">
        <Sun className="size-5" strokeWidth={2.4} />
      </span>
      <span className="hidden whitespace-nowrap leading-none sm:block">
        <b className="block text-xl font-extrabold tracking-tighter text-gradient">{SITE.name}</b>
        <span className="text-[10.5px] font-medium text-gray-500">{SITE.tagline}</span>
      </span>
    </Link>
  );
}
