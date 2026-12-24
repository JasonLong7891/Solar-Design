import type { Metadata } from "next";
import { DEFAULT_DESIGN, decodeDesign } from "@/lib/solar";
import { getRates } from "@/lib/data";
import { Calculator } from "@/components/calculator";

export const metadata: Metadata = { title: "Design my solar system", description: "Add your appliances and get the right solar system size in kW, with panels, inverter, battery and a full price." };
export const dynamic = "force-dynamic";

export default async function DesignPage({ searchParams }: { searchParams: Promise<{ d?: string }> }) {
  const { d } = await searchParams;
  const rates = await getRates();
  return (
    <div className="bg-gradient-to-b from-yellow-50/70 to-white">
      <div className="mx-auto max-w-7xl px-4 pb-24 pt-8 md:px-6 md:py-10 lg:pb-10">
        <p className="pill-info">Free · takes 2 minutes</p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl">Design your <span className="text-gradient">solar system</span></h1>
        <p className="mt-2 max-w-2xl text-gray-600">Tell us what you run at home. We work out the system size in kilowatts, the panels, inverter and battery you need, and what it costs installed.</p>
        <div className="mt-8"><Calculator initial={decodeDesign(d) ?? DEFAULT_DESIGN} rates={rates} /></div>
      </div>
    </div>
  );
}
