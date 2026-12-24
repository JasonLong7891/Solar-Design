import Link from "next/link";
import { BadgeCheck, ClipboardCheck, ShieldCheck, Wrench } from "lucide-react";
import { SITE } from "@/lib/site";
import { Logo } from "./logo";

export function Footer() {
  const cols: [typeof Wrench, string, string][] = [
    [ClipboardCheck, "Free site survey", "We check your roof, shade and wiring before the final quote"],
    [Wrench, "Certified installers", "Galvanised structure, proper earthing and surge protection"],
    [BadgeCheck, "Net billing paperwork", "We file the DISCO application and arrange the green meter"],
    [ShieldCheck, "Official warranty", "Brand warranty on panels, inverters and batteries"],
  ];
  return (
    <footer className="border-t border-gray-100 bg-white print:hidden">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-[1.2fr_2fr] md:px-6">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-gray-500">Home solar, done properly: tell us your appliances, get a design and a full quote, and we install it. Call {SITE.phone}.</p>
          <div className="mt-4 flex flex-wrap gap-3 text-sm font-medium">
            <Link href="/design" className="text-yellow-700 hover:text-yellow-800">Design my system</Link>
            <Link href="/blog" className="text-gray-600 hover:text-yellow-700">News & guides</Link>
          </div>
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          {cols.map(([Icon, t, d]) => (
            <div key={t} className="flex gap-3">
              <span className="icon-chip size-10"><Icon className="size-5" /></span>
              <div><b className="text-sm text-gray-900">{t}</b><p className="mt-0.5 text-sm text-gray-500">{d}</p></div>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-gray-100">
        <div className="mx-auto max-w-7xl px-4 py-6 text-xs text-gray-500 md:px-6">
          © {new Date().getFullYear()} {SITE.name}. Designs and quotes are estimates until the site survey; prices change with the market.
        </div>
      </div>
    </footer>
  );
}
