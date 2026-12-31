import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Lock } from "lucide-react";
import { adminConfigured, isAdmin, passwordMatches, startAdminSession } from "@/lib/auth";
import { Logo } from "@/components/logo";
import { makeT } from "@/lib/i18n";

export const metadata: Metadata = { title: "Office sign in", robots: { index: false } };
export const dynamic = "force-dynamic";

async function signIn(form: FormData) {
  "use server";
  if (!passwordMatches(String(form.get("password") ?? ""))) {
    await new Promise((r) => setTimeout(r, 1200)); // slows down guessing
    redirect("/admin/login?err=1");
  }
  await startAdminSession();
  redirect("/admin");
}

export default async function Login({ searchParams }: { searchParams: Promise<{ err?: string }> }) {
  if (await isAdmin()) redirect("/admin");
  const { err } = await searchParams;
  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-br from-yellow-50 via-amber-50 to-orange-50 px-4">
      <div className="card w-full max-w-sm p-6">
        <Logo t={makeT("en")} />
        <h1 className="mt-6 text-xl font-bold text-gray-900">Office sign in</h1>
        {!adminConfigured() ? (
          <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">The office is switched off. Set <b>ADMIN_PASSWORD</b> and <b>SESSION_SECRET</b> (16+ characters) in <b>.env</b>, then restart.</p>
        ) : (
          <form action={signIn} className="mt-4 space-y-3">
            <div><label className="label" htmlFor="password">Password</label><input id="password" name="password" type="password" required autoFocus autoComplete="current-password" className="input" /></div>
            {err && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700" role="alert">That password isn't right.</p>}
            <button className="btn-primary w-full"><Lock className="size-4" />Sign in</button>
          </form>
        )}
      </div>
    </div>
  );
}
