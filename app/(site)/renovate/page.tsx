import type { Metadata } from "next";
import { getT } from "@/lib/lang";
import { availability } from "@/lib/data";
import { today, workingDays } from "@/lib/time";
import { RenovateTool } from "@/components/renovate-tool";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> { const t = await getT(); return { title: t("Kitchens and bathrooms", "کچن اور باتھ روم") }; }
export default async function Renovate({ searchParams }: { searchParams: Promise<{ room?: string }> }) {
  const { room } = await searchParams;
  return <RenovateTool days={await availability(workingDays(today(), 7), "visit")} startRoom={room === "kitchen" ? "kitchen" : "bathroom"} />;
}
