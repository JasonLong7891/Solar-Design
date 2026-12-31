import { LogOut } from "lucide-react";
import { requireTech } from "@/lib/auth";
import { getT } from "@/lib/lang";
import { Logo } from "@/components/logo";
import { LangButton } from "@/components/lang-button";
import { techSignOut } from "../actions";

export const dynamic = "force-dynamic";
export default async function TechLayout({ children }: { children: React.ReactNode }) {
  const [tech, t] = await Promise.all([requireTech(), getT()]);
  return (
    <div className="min-h-screen bg-canvas">
      <header className="sticky top-0 z-30 border-b border-gray-100 bg-white"><div className="mx-auto flex h-16 max-w-xl items-center gap-2 px-4"><Logo t={t} /><b className="ms-auto truncate text-sm">{tech.name}</b><LangButton t={t} /><form action={techSignOut}><button aria-label={t("Sign out", "سائن آؤٹ")} className="grid size-10 cursor-pointer place-items-center text-gray-500 hover:text-red-600"><LogOut className="size-5 rtl:rotate-180" /></button></form></div></header>
      <main className="mx-auto max-w-xl px-4 py-5">{children}</main>
    </div>
  );
}
