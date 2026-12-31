import Link from "next/link";
import { redirect } from "next/navigation";
import { Boxes, CalendarDays, ExternalLink, FileText, Inbox, LogOut, Settings, Tags, Wallet } from "lucide-react";
import { endAdminSession, requireAdmin } from "@/lib/auth";
import { claimedCount } from "@/lib/data";
import { makeT } from "@/lib/i18n";
import { Logo } from "@/components/logo";

export const dynamic = "force-dynamic";
async function signOut() { "use server"; await endAdminSession(); redirect("/admin/login"); }

export default async function OfficeLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const check = await claimedCount();
  const nav: [string, string, typeof Inbox, number?][] = [["/admin", "Schedule", CalendarDays], ["/admin/jobs", "Jobs", Inbox], ["/admin/quotes", "Quotes", FileText], ["/admin/payments", "Payments", Wallet, check], ["/admin/prices", "Prices", Tags], ["/admin/stock", "Van stock", Boxes], ["/admin/settings", "Team & settings", Settings]];
  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-gray-100 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 md:px-6">
          <Logo t={makeT("en")} /><span className="pill-neutral">Office</span>
          <div className="ms-auto flex items-center gap-1 text-sm font-medium">
            <a href="/" target="_blank" className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-gray-700 hover:text-yellow-700"><ExternalLink className="size-4" />Site</a>
            <form action={signOut}><button className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-gray-500 hover:text-red-600"><LogOut className="size-4" />Sign out</button></form>
          </div>
          <nav className="flex w-full gap-1 overflow-x-auto text-sm font-medium [scrollbar-width:none]">
            {nav.map(([href, label, Icon, n]) => <Link key={href} href={href} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-gray-700 hover:bg-yellow-50 hover:text-yellow-700"><Icon className="size-4" />{label}{!!n && <span className="rounded-full bg-orange-600 px-1.5 text-[11px] font-bold leading-5 text-white">{n}</span>}</Link>)}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8 md:px-6">{children}</main>
    </div>
  );
}
