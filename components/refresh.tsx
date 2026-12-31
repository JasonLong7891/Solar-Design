"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
/** Keeps a page current while someone is watching it. */
export function Refresh({ seconds = 30 }: { seconds?: number }) {
  const router = useRouter();
  useEffect(() => { const i = setInterval(() => { if (!document.hidden) router.refresh(); }, seconds * 1000); return () => clearInterval(i); }, [router, seconds]);
  return null;
}
