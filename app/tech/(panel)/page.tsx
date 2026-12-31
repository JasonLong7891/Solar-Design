import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { requireTech } from "@/lib/auth";
import { getT } from "@/lib/lang";
import { activeProjects, jobsFor } from "@/lib/data";
import { areaUr } from "@/lib/site";
import { addDays, dateText, isDate, slotText, today } from "@/lib/time";
import { roomName } from "@/lib/renovate";
import { Refresh } from "@/components/refresh";

export const metadata: Metadata = { title: "My jobs", robots: { index: false } };
export default async function TechHome({ searchParams }: { searchParams: Promise<{ date?: string }> }) {
  const [tech, t, sp] = await Promise.all([requireTech(), getT(), searchParams]);
  const date = isDate(sp.date) ? sp.date : today();
  const [list, projects] = await Promise.all([jobsFor(tech.id, date), activeProjects()]);
  const project = projects.find((p) => p.techId === tech.id && p.dates.includes(date));
  const nextId = list.find((j) => j.status !== "done")?.id;
  const name: Record<string, string> = { new: t("Planned", "طے شدہ"), confirmed: t("Planned", "طے شدہ"), onway: t("On the way", "راستے میں"), working: t("Working", "کام جاری"), done: t("Done", "مکمل") };
  return (
    <>
      <Refresh seconds={60} />
      <div className="flex items-center justify-between gap-2"><Link href={`/tech?date=${addDays(date, -1)}`} aria-label={t("Previous day", "پچھلا دن")} className="btn-ghost px-3"><ChevronLeft className="size-5 rtl:rotate-180" /></Link><h1 className="text-center text-xl! font-extrabold tracking-tight">{date === today() ? `${t("Today", "آج")}${t(", ", "، ")}` : ""}{dateText(date, t.lang)}</h1><Link href={`/tech?date=${addDays(date, 1)}`} aria-label={t("Next day", "اگلا دن")} className="btn-ghost px-3"><ChevronRight className="size-5 rtl:rotate-180" /></Link></div>
      <div className="mt-5 space-y-3">
        {project && <div className="rounded-xl bg-gray-900 p-5 text-white"><p className="text-sm text-gray-300">{t(`Project, day ${project.dates.indexOf(date) + 1} of ${project.days}`, `پراجیکٹ، دن ${project.dates.indexOf(date) + 1} / ${project.days}`)}</p><b className="block text-lg" dir="auto">{project.title}</b><p className="text-sm text-gray-300" dir="auto">{project.name}, {project.address}</p></div>}
        {list.map((j) => (
          <Link key={j.id} href={`/tech/job/${j.id}`} className={`card block p-4 ${j.id === nextId ? "ring-2 ring-yellow-400" : ""}`}>
            <span className="flex items-center justify-between text-sm"><b className="text-yellow-700">{slotText(j.slot, t.lang)}</b><span className={j.status === "done" ? "pill-ok" : j.id === nextId ? "pill-pay" : "pill-neutral"}>{name[j.status]}</span></span>
            <b className="mt-1 block text-lg leading-snug">{j.kind === "repair" ? j.items.map((i) => `${t(i.en, i.ur)}${i.qty > 1 ? ` × ${i.qty}` : ""}`).join(t(", ", "، ")) || j.note : j.kind === "business" ? t("Business survey", "کاروباری سروے") : t(`Measure a ${roomName(j.details.room === "kitchen" ? "kitchen" : "bathroom", "en")}`, `${roomName(j.details.room === "kitchen" ? "kitchen" : "bathroom", "ur")} کا ناپ`)}</b>
            <span className="mt-1 flex items-start gap-1.5 text-sm text-gray-600"><MapPin className="mt-1 size-4 shrink-0" /><span dir="auto">{j.name}, {t(j.area, areaUr(j.area))}</span></span>
          </Link>
        ))}
        {!list.length && !project && <p className="card p-10 text-center text-sm text-gray-500">{t("No jobs on this day.", "اس دن کوئی کام نہیں۔")}</p>}
      </div>
    </>
  );
}
