import type { Metadata } from "next";
import { getJob, listStaff } from "@/lib/data";
import { SIZES, STAGES, estimate, quoteLines, type Room } from "@/lib/renovate";
import { addDays, today, workingDays } from "@/lib/time";
import { QuoteEditor, type QuoteDraft } from "@/components/quote-editor";
import { Notice } from "@/components/notice";

export const metadata: Metadata = { title: "New quote", robots: { index: false } };
export default async function NewQuote({ searchParams }: { searchParams: Promise<{ job?: string; ok?: string; err?: string }> }) {
  const sp = await searchParams;
  const [job, team] = await Promise.all([sp.job ? getJob(Number(sp.job)) : undefined, listStaff(true)]);
  const d = job?.details ?? {}, reno = job?.kind === "renovation", room = (d.room === "kitchen" ? "kitchen" : "bathroom") as Room, size = Number(d.size) || 0, level = Number(d.level) || 0;
  const ur = job?.lang === "ur";
  const draft: QuoteDraft = {
    jobId: job?.id, name: job?.name ?? "", phone: job?.phone ?? "", lang: job?.lang ?? "en", address: job ? `${job.address}, ${job.area}` : "",
    title: reno ? (ur ? `${room === "kitchen" ? "نیا کچن" : "نیا باتھ روم"}، ${SIZES[room][size][1]}` : `New ${room}, ${SIZES[room][size][0].toLowerCase()}`) : job?.kind === "business" ? `Electrical work, ${String(d.company ?? "")}` : "",
    lines: reno ? quoteLines(room, size, level, ur ? "ur" : "en") : [], options: [], taxPct: 0, stagePct: STAGES.map((s) => s.pct),
    startOn: workingDays(addDays(today(), 7), 1)[0], days: reno ? estimate(room, size, level).days : 7, techId: null, validUntil: addDays(today(), 15), excluded: "",
  };
  return <><Notice ok={sp.ok} err={sp.err} /><h1 className="mb-5 text-[28px] font-extrabold tracking-tight">New quote{job ? ` for ${job.name}` : ""}</h1><QuoteEditor draft={draft} team={team} /></>;
}
