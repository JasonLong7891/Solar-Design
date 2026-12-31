import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { getT } from "@/lib/lang";
import { getBusiness } from "@/lib/data";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [t, b] = await Promise.all([getT(), getBusiness()]);
  return (
    <div className="flex min-h-screen flex-col">
      <Header t={t} b={b} />
      <main className="flex-1">{children}</main>
      <Footer t={t} b={b} />
    </div>
  );
}
