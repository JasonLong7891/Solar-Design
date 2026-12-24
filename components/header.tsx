import Link from "next/link";
import { BadgeCheck, Calculator, ClipboardCheck, Factory, MapPin, Newspaper, Phone, Wrench } from "lucide-react";
import { SITE } from "@/lib/site";
import { Logo } from "./logo";

export function Header() {
  const nav: [string, string, typeof Calculator][] = [
    ["/design", "Design my system", Calculator],
    ["/#installation", "Installation", Wrench],
    ["/industrial", "Industrial", Factory],
    ["/blog", "News & guides", Newspaper],
  ];
  return (
    <header className="sticky top-0 z-40 w-full print:hidden">
      <div className="hidden border-b border-gray-100 bg-gray-50 text-xs text-gray-600 md:block">
        <div className="mx-auto flex max-w-7xl items-center gap-6 px-6 py-2">
          <span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5 text-yellow-600" />Installing across <b className="text-gray-900">{SITE.areas}</b></span>
          <span className="inline-flex items-center gap-1.5"><BadgeCheck className="size-3.5 text-yellow-600" />Tier-1 panels · official warranty</span>
          <span className="ml-auto inline-flex items-center gap-1.5"><Phone className="size-3.5 text-yellow-600" />Solar desk: {SITE.phone}</span>
        </div>
      </div>
      <div className="border-b border-gray-100 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 md:px-6">
          <Logo />
          <nav className="ml-auto flex items-center gap-1 text-sm font-medium">
            {nav.map(([href, label, Icon]) => (
              <Link key={href} href={href} className="hidden items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-gray-700 transition-colors hover:text-yellow-600 lg:inline-flex"><Icon className="size-4" />{label}</Link>
            ))}
            <Link href="/survey" className="btn-outline hidden whitespace-nowrap px-3 py-2 sm:inline-flex"><ClipboardCheck className="size-4" />Free site survey</Link>
            <Link href="/design" className="btn-primary whitespace-nowrap px-3 py-2"><Calculator className="size-4" /><span className="hidden sm:inline">Get my design</span><span className="sm:hidden">Design</span></Link>
          </nav>
        </div>
        <div className="flex gap-1 overflow-x-auto border-t border-gray-100 px-4 py-2 text-sm font-medium text-gray-700 lg:hidden [scrollbar-width:none]">
          {nav.map(([href, label]) => <Link key={href} href={href} className="shrink-0 rounded-md px-2.5 py-1.5 hover:text-yellow-600">{label}</Link>)}
          <Link href="/survey" className="shrink-0 rounded-md px-2.5 py-1.5 font-semibold text-yellow-700">Free site survey</Link>
        </div>
      </div>
    </header>
  );
}
