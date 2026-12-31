"use client";
import { useState } from "react";
import { rs } from "@/lib/i18n";
import { COMPARE, LEVELS, ROOMS, SIZES, estimate, roomName, type Room } from "@/lib/renovate";
import type { Day } from "@/lib/data";
import { RoomPicture } from "./room-picture";
import { Stages } from "./stages";
import { VisitForm } from "./visit-form";
import { useT } from "./lang-provider";

function Choice({ legend, options, value, onPick }: { legend: string; options: string[]; value: number; onPick: (i: number) => void }) {
  return (
    <fieldset><legend className="label">{legend}</legend>
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>{options.map((o, i) => <button key={o} type="button" onClick={() => onPick(i)} aria-pressed={i === value} className={`min-h-12 cursor-pointer rounded-xl border px-2 text-sm font-semibold ${i === value ? "border-yellow-600 bg-yellow-600 text-white" : "border-gray-200 bg-white text-gray-800 hover:border-yellow-400"}`}>{o}</button>)}</div>
    </fieldset>
  );
}

/** The estimate, the drawing, what each finish includes, the payment stages and the visit form, all following the same choices. */
export function RenovateTool({ days, startRoom }: { days: Day[]; startRoom: Room }) {
  const t = useT();
  const [room, setRoom] = useState<Room>(startRoom);
  const [size, setSize] = useState(1);
  const [level, setLevel] = useState(1);
  const e = estimate(room, size, level), i = t.ur ? 1 : 0;
  return (
    <>
      <section className="bg-gradient-to-br from-yellow-50 via-amber-50 to-orange-50">
        <div className="mx-auto max-w-7xl px-4 py-10 md:px-6 md:py-14">
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 md:text-5xl">{t("What will a new ", "نئے ")}<span className="text-gradient">{roomName(room, t.lang)}</span>{t(" cost?", " پر کتنا خرچ آئے گا؟")}</h1>
          <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_1.25fr]">
            <div className="card space-y-5 p-5 md:p-6">
              <Choice legend={t("Room", "کمرہ")} options={ROOMS.map((r) => (t.ur ? roomName(r, "ur") : r === "kitchen" ? "Kitchen" : "Bathroom"))} value={ROOMS.indexOf(room)} onPick={(n) => setRoom(ROOMS[n])} />
              <Choice legend={t("Floor size", "فرش کا سائز")} options={SIZES[room].map((s) => s[i])} value={size} onPick={setSize} />
              <Choice legend={t("Finish", "معیار")} options={LEVELS.map((l) => l[i])} value={level} onPick={setLevel} />
              <div className="border-t border-dashed border-gray-200 pt-4" aria-live="polite">
                <p className="text-sm text-gray-500">{t("Usual price with materials and labour", "سامان اور مزدوری سمیت عام قیمت")}</p>
                <p className="mt-1 text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl">{t(`${rs(e.low)} – ${e.high.toLocaleString("en-US")}`, `${e.low.toLocaleString("en-US")} سے ${rs(e.high, "ur")}`)}</p>
                <p className="mt-1 text-sm text-gray-600">{t(`About ${e.days} working days. The fixed price comes after a free visit.`, `تقریباً ${e.days} دن۔ پکی قیمت مفت وزٹ کے بعد۔`)}</p>
              </div>
              <a href="#visit" className="btn-primary w-full py-3">{t("Book a free visit", "مفت وزٹ بک کریں")}</a>
            </div>
            <div className="card overflow-hidden"><RoomPicture room={room} level={level} label={t(`Drawing of the ${room}, ${LEVELS[level][0]} finish`, `${roomName(room, "ur")} کا خاکہ، معیار ${LEVELS[level][1]}`)} /></div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <section className="py-12">
          <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 md:text-3xl">{t("What each finish includes", "ہر معیار میں کیا شامل ہے")}</h2>
          <div className="card mt-6 overflow-x-auto"><table className="w-full min-w-[640px] text-sm">
            <thead><tr><th className="th w-[19%]"><span className="sr-only">{t("Part", "حصہ")}</span></th>{LEVELS.map((l, n) => <th key={l[0]} scope="col" className={`th w-[27%] text-sm! normal-case! ${n === level ? "bg-yellow-100! text-yellow-900!" : ""}`}>{l[i]}</th>)}</tr></thead>
            <tbody>{COMPARE[room].map((row) => <tr key={row.en}><th scope="row" className="border-b border-gray-100 px-3 py-3 text-start font-semibold text-gray-900">{t(row.en, row.ur)}</th>{row.cells.map((c, n) => <td key={c[0]} className={`border-b border-gray-100 px-3 py-3 text-gray-700 ${n === level ? "bg-yellow-50" : ""}`}>{c[i]}</td>)}</tr>)}</tbody>
          </table></div>
        </section>

        <section className="pb-12">
          <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 md:text-3xl">{t("30% to start, the rest as the work is finished", "شروع میں 30%، باقی کام مکمل ہونے کے ساتھ")}</h2>
          <p className="mb-6 mt-2 max-w-3xl text-gray-600">{t("The advance buys your tiles and fittings, and you get the shop receipts. We ask for the next stage only when you agree the last one is done. Amounts below follow your estimate.", "ایڈوانس سے آپ کی ٹائلیں اور فٹنگ خریدی جاتی ہے اور رسیدیں آپ کو ملتی ہیں۔ اگلی رقم تب مانگتے ہیں جب آپ مان لیں کہ پچھلا مرحلہ مکمل ہے۔ نیچے کی رقم آپ کے اندازے کے مطابق ہے۔")}</p>
          <Stages t={t} total={e.mid} />
        </section>

        <section id="visit" className="scroll-mt-28 pb-16">
          <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr]">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 md:text-3xl">{t("Free measuring visit", "مفت ناپ کا وزٹ")}</h2>
              <p className="mt-3 text-gray-600">{t("Our engineer measures the room, checks the pipes and wiring, and shows you tile and cabinet samples. Your itemised quote comes on WhatsApp, and you accept it on your phone.", "ہمارا انجینئر کمرے کا ناپ لیتا ہے، پائپ اور وائرنگ دیکھتا ہے، اور ٹائل اور کیبنٹ کے نمونے دکھاتا ہے۔ تفصیلی کوٹیشن واٹس ایپ پر آتا ہے اور آپ فون پر ہی منظور کرتے ہیں۔")}</p>
              <p className="mt-4 rounded-xl bg-yellow-50 p-4 text-sm font-medium text-yellow-900">{t(`We'll bring samples for a ${room} of ${SIZES[room][size][0].toLowerCase()} in the “${LEVELS[level][0]}” finish.`, `ہم ${roomName(room, "ur")}، معیار ${LEVELS[level][1]}، ${SIZES[room][size][1]} کے نمونے لائیں گے۔`)}</p>
            </div>
            <div className="card p-5 md:p-6"><VisitForm kind="renovation" days={days} hidden={{ room, size, level }} /></div>
          </div>
        </section>
      </div>
    </>
  );
}
