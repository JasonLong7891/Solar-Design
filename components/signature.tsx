"use client";
import { useRef, useState } from "react";
import { useT } from "./lang-provider";

/** The customer signs with a finger. The drawing is saved as a short SVG path. */
export function Signature() {
  const t = useT();
  const svg = useRef<SVGSVGElement>(null), drawing = useRef(false);
  const [d, setD] = useState("");
  const at = (e: React.PointerEvent) => { const r = svg.current!.getBoundingClientRect(); return `${Math.round(((e.clientX - r.left) / r.width) * 340)} ${Math.round(((e.clientY - r.top) / r.height) * 130)}`; };
  return (
    <div>
      <input type="hidden" name="signPath" value={d} />
      <svg ref={svg} viewBox="0 0 340 130" className="w-full touch-none rounded-xl border-2 border-dashed border-gray-300 bg-white" role="img" aria-label={t("Signature box", "دستخط کی جگہ")}
        onPointerDown={(e) => { drawing.current = true; e.currentTarget.setPointerCapture(e.pointerId); const p = at(e); setD((s) => `${s}${s ? " " : ""}M${p}`); }}
        onPointerMove={(e) => { if (drawing.current) { const p = at(e); setD((s) => (s.length < 11_900 ? `${s} L${p}` : s)); } }}
        onPointerUp={() => { drawing.current = false; }} onPointerCancel={() => { drawing.current = false; }}>
        <path d="M24 104h292" stroke="#d1d5db" strokeWidth="1.5" /><path d={d} fill="none" stroke="#111827" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <button type="button" onClick={() => setD("")} className="mt-1 min-h-10 cursor-pointer text-sm font-semibold text-yellow-700">{t("Clear and sign again", "مٹا کر دوبارہ دستخط")}</button>
    </div>
  );
}
