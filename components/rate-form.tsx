"use client";
import { useState } from "react";
import { Star } from "lucide-react";
import { rate } from "@/app/(site)/job/[token]/actions";
import { useT } from "./lang-provider";

export function RateForm({ token, rating, review }: { token: string; rating: number | null; review: string }) {
  const t = useT();
  const [n, setN] = useState(rating ?? 0);
  return (
    <form action={rate} className="mt-3 space-y-3">
      <input type="hidden" name="token" value={token} /><input type="hidden" name="rating" value={n} />
      <div className="flex gap-1" role="group" aria-label={t("Your rating", "آپ کی ریٹنگ")}>{[1, 2, 3, 4, 5].map((i) => <button key={i} type="button" onClick={() => setN(i)} aria-pressed={i <= n} aria-label={t(`${i} out of 5`, `5 میں سے ${i}`)} className="grid size-11 cursor-pointer place-items-center rounded-lg hover:bg-yellow-50"><Star className={`size-7 ${i <= n ? "fill-yellow-400 text-yellow-500" : "text-gray-300"}`} /></button>)}</div>
      <textarea name="review" rows={2} defaultValue={review} className="input" aria-label={t("Your comment", "آپ کی رائے")} placeholder={t("What went well, and what could be better?", "کیا اچھا رہا، کیا بہتر ہو سکتا ہے؟")} />
      <button disabled={!n} className="btn-primary">{rating ? t("Update my rating", "رائے بدلیں") : t("Send my rating", "رائے بھیجیں")}</button>
    </form>
  );
}
