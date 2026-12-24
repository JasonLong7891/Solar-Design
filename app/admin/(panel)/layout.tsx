import Link from "next/link";
import { ExternalLink, Inbox, LogOut, Tags } from "lucide-react";
import { endAdminSession, requireAdmin } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Logo } from "@/components/logo";

export const dynamic = "force-dynamic";

async function signOut() {
  "use server";
  await endAdminSession();
  redirect("/admin/login");
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-gray-100 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 md:px-6">
          <Logo />
          <span className="pill-neutral">Admin</span>
          <nav className="ml-auto flex items-center gap-1 text-sm font-medium">
            <Link href="/admin" className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-gray-700 hover:text-yellow-700"><Inbox className="size-4" />Requests</Link>
            <Link href="/admin/prices" className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-gray-700 hover:text-yellow-700"><Tags className="size-4" />Prices</Link>
            <a href="/" target="_blank" className="hidden items-center gap-1.5 rounded-lg px-3 py-2 text-gray-700 hover:text-yellow-700 sm:inline-flex"><ExternalLink className="size-4" />Site</a>
            <form action={signOut}><button className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-gray-500 hover:text-red-600"><LogOut className="size-4" />Sign out</button></form>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 md:px-6">{children}</main>
    </div>
  );
}
