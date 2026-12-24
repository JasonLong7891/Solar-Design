import type { Metadata } from "next";
import { CheckCircle2 } from "lucide-react";
import { decodeDesign, hasLoad, quote } from "@/lib/solar";
import { getRates } from "@/lib/data";
import { SurveyForm } from "@/components/survey-form";

export const metadata: Metadata = { title: "Book a free site survey", description: "Our engineer checks your roof, shade and wiring, confirms the design and gives you a final price." };

export default async function SurveyPage({ searchParams }: { searchParams: Promise<{ d?: string }> }) {
  const { d } = await searchParams;
  const decoded = decodeDesign(d);
  const design = decoded && hasLoad(decoded) ? decoded : null;
  const s = design ? quote(design, await getRates()).sizing : null;
  const summary = design && s ? `${s.pvKw} kW ${design.type} system, ${s.panels} panels${s.batteryKwh ? `, ${s.batteryKwh} kWh battery` : ""}` : undefined;
  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 md:grid-cols-[1fr_1.4fr] md:px-6">
      <div>
        <p className="pill-info">Free · no obligation</p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900">Book a free <span className="text-gradient">site survey</span></h1>
        <p className="mt-3 text-gray-600">A calculator gets you close. Our engineer visits to make it exact, then you get a final, fixed price.</p>
        <ul className="mt-6 space-y-3 text-sm text-gray-700">
          {["Checks your roof: space, direction, shade and strength", "Measures your actual load and the wiring to your meter", "Confirms the panel layout, inverter and battery", "Explains net billing and handles the DISCO paperwork", "Gives you a final written quote"].map((t) => (
            <li key={t} className="flex gap-2"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-green-600" />{t}</li>
          ))}
        </ul>
      </div>
      <div className="card p-5 md:p-6"><SurveyForm design={d && design ? d : undefined} city={design?.city} summary={summary} /></div>
    </div>
  );
}
