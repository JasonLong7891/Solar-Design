import type { Room } from "@/lib/renovate";

/** A drawing of the room that changes with the finish: tiles, cabinets and taps. */
const LOOK = [
  { wall: "#ffffff", grout: "#e5e7eb", upper: "#f9fafb", floor: "#d1d5db", unit: "#ffffff", metal: "#9ca3af", top: "#e5e7eb", w: 44, h: 44, d: "M0 0H44M0 0V44", from: 170, r: 4 },
  { wall: "#fef3c7", grout: "#ffffff", upper: "#fffbeb", floor: "#a8a29e", unit: "#eab308", metal: "#6b7280", top: "#fafaf9", w: 84, h: 48, d: "M0 0H84M0 24H84M0 0V24M42 24V48", from: 14, r: 14 },
  { wall: "#374151", grout: "#4b5563", upper: "#1f2937", floor: "#111827", unit: "#b45309", metal: "#fcd34d", top: "#f3f4f6", w: 214, h: 186, d: "M0 0H214M0 0V186", from: 14, r: 58 },
];
export function RoomPicture({ room, level, label }: { room: Room; level: number; label: string }) {
  const k = LOOK[level], id = `tile-${room}-${level}`, ink = "#111827";
  return (
    <svg viewBox="0 0 640 430" className="block h-auto w-full" role="img" aria-label={label}>
      <defs><pattern id={id} width={k.w} height={k.h} patternUnits="userSpaceOnUse"><rect width="100%" height="100%" fill={k.wall} /><path d={k.d} fill="none" stroke={k.grout} strokeWidth="2" /></pattern></defs>
      <rect width="640" height="430" fill={k.upper} />
      {room === "bathroom" ? (
        <>
          <rect y={k.from} width="640" height={386 - k.from} fill={`url(#${id})`} /><rect y="386" width="640" height="44" fill={k.floor} />
          <g stroke={ink} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
            <rect x="30" y="70" width="176" height="316" rx="4" fill="#e0f2fe" fillOpacity=".55" /><path d="M118 70v316" />
            <path d="M62 300V104h52v14" fill="none" stroke={k.metal} strokeWidth="7" /><path d="M94 118h42" stroke={k.metal} strokeWidth="10" /><path d="M102 134v16M115 136v20M128 134v16" stroke="#0ea5e9" />
            <circle cx="62" cy="252" r="9" fill={k.metal} />
            <rect x="280" y="92" width="138" height="116" rx={k.r} fill="#e5e7eb" /><path d="m300 138 28-28M306 160l44-44" stroke="#ffffff" strokeWidth="5" />
            <path d="M262 250h174v18H262z" fill="#ffffff" /><rect x="272" y="268" width="154" height={level ? 86 : 62} fill={k.unit} /><path d="M349 250v-24h18v8" fill="none" stroke={k.metal} strokeWidth="7" /><path d="M331 304h36" stroke={k.metal} strokeWidth="5" />
            <rect x="520" y="212" width="78" height="62" rx="5" fill="#ffffff" /><path d="M512 292h94c0 34-18 50-30 52v42h-34v-42c-12-2-30-18-30-52z" fill="#ffffff" /><path d="M508 286h102" strokeWidth="8" /><path d="M548 228h22" stroke={k.metal} strokeWidth="5" />
            <path d="M486 236v40c0 12 14 12 14 0" fill="none" stroke={k.metal} strokeWidth="4" /><path d="M480 230h14v14h-14z" fill={k.metal} />
            <path d="M349 0v24" /><path d="M322 24h54l-8 18h-38z" fill="#f59e0b" /><rect x="544" y="40" width="50" height="50" rx="7" fill="#ffffff" /><path d="M554 55h30M554 65h30M554 75h30" />
          </g>
        </>
      ) : (
        <>
          <rect x="118" y="174" width="522" height="80" fill={`url(#${id})`} /><rect y="390" width="640" height="40" fill={k.floor} />
          <g stroke={ink} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
            <rect x="22" y="76" width="96" height="314" rx="5" fill="#ffffff" /><path d="M22 190h96" /><path d="M102 138v32M102 210v58" stroke={k.metal} strokeWidth="6" />
            <rect x="136" y="62" width="150" height="112" fill={k.unit} /><path d="M211 62v112" /><path d="M202 144v16M220 144v16" stroke={k.metal} strokeWidth="5" />
            <path d="M322 62h52v58l22 26v14h-96v-14l22-26z" fill="#ffffff" />
            <rect x="410" y="62" width="212" height="112" fill={k.unit} /><path d="M516 62v112" /><path d="M507 144v16M525 144v16" stroke={k.metal} strokeWidth="5" />
            <rect x="128" y="254" width="504" height="16" fill={k.top} /><rect x="136" y="270" width="488" height="112" fill={k.unit} /><path d="M210 270v112M294 270v112M402 270v112M512 270v112M136 304h74M136 342h74" />
            <rect x="306" y="286" width="84" height="80" rx="3" fill="#ffffff" /><path d="M316 300h64" strokeWidth="5" /><rect x="316" y="314" width="64" height="40" fill={ink} />
            <path d="M312 250h28M356 250h28" strokeWidth="6" /><path d="M462 254v-44a16 16 0 0 1 32 0v8" fill="none" stroke={k.metal} strokeWidth="7" />
            <path d="M160 288h26M160 324h26M160 362h26M282 314v24M414 314v24M500 314v24M524 314v24" stroke={k.metal} strokeWidth="5" />
            <path d="M572 224h28v30h-28z" fill="#f59e0b" /><path d="M600 230h10v16h-10" fill="none" />
          </g>
        </>
      )}
    </svg>
  );
}
