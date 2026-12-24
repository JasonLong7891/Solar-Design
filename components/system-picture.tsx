import { inverterText, type DesignInput, type MountType, type Sizing } from "@/lib/solar";

/**
 * A picture of the customer's own system: the house, the panels on the roof (one drawn per panel), the inverter,
 * the battery and every appliance in their list, wired to the inverter. It redraws whenever the design changes.
 */

type Kind = "fan" | "light" | "fridge" | "freezer" | "ac" | "cooler" | "tv" | "router" | "laptop" | "pc" | "washer" | "iron" | "microwave" | "kettle" | "pump" | "geyser" | "plug";
const KIND: Record<string, Kind> = {
  fan: "fan", "dc-fan": "fan", led: "light", tube: "light", fridge: "fridge", freezer: "freezer", ac1: "ac", ac15: "ac", ac2: "ac", ac15n: "ac", cooler: "cooler",
  tv: "tv", router: "router", laptop: "laptop", pc: "pc", washer: "washer", iron: "iron", microwave: "microwave", kettle: "kettle", motor05: "pump", motor1: "pump", geyser: "geyser",
};
const LABEL: Record<Kind, [string, string]> = {
  fan: ["fan", "fans"], light: ["light", "lights"], fridge: ["fridge", "fridges"], freezer: ["freezer", "freezers"], ac: ["AC", "ACs"], cooler: ["cooler", "coolers"],
  tv: ["TV", "TVs"], router: ["router", "routers"], laptop: ["laptop", "laptops"], pc: ["computer", "computers"], washer: ["washing machine", "washing machines"],
  iron: ["iron", "irons"], microwave: ["microwave", "microwaves"], kettle: ["kettle", "kettles"], pump: ["water motor", "water motors"], geyser: ["geyser", "geysers"], plug: ["other", "others"],
};

const INK = "#1f2937", WIRE = "#1d7fd1", PANEL = "#1e293b", CELL = "#334155";

function Appliance({ kind }: { kind: Kind }) {
  // Each drawing fits a 64 x 60 box with its base on y = 60
  switch (kind) {
    case "fan": return (<g><line x1="32" y1="0" x2="32" y2="16" stroke={INK} strokeWidth="3" /><g className="sp-spin" style={{ transformOrigin: "32px 26px" }}>{[0, 120, 240].map((r) => <ellipse key={r} cx="32" cy="12" rx="6" ry="15" fill="#cbd5e1" stroke="#64748b" transform={`rotate(${r} 32 26)`} />)}</g><circle cx="32" cy="26" r="6" fill="#94a3b8" /></g>);
    case "light": return (<g><circle cx="32" cy="28" r="22" fill="#fde68a" opacity=".35" /><circle cx="32" cy="26" r="13" fill="#fde047" stroke="#ca8a04" strokeWidth="2" /><rect x="26" y="38" width="12" height="10" rx="2" fill="#9ca3af" /><line x1="32" y1="0" x2="32" y2="13" stroke={INK} strokeWidth="2" /></g>);
    case "fridge": return (<g><rect x="16" y="0" width="32" height="60" rx="4" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="2" /><line x1="16" y1="22" x2="48" y2="22" stroke="#94a3b8" strokeWidth="2" /><rect x="42" y="6" width="2.5" height="10" fill="#64748b" /><rect x="42" y="28" width="2.5" height="16" fill="#64748b" /></g>);
    case "freezer": return (<g><rect x="2" y="24" width="60" height="36" rx="4" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="2" /><rect x="2" y="20" width="60" height="8" rx="3" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="2" /><rect x="26" y="30" width="12" height="3" rx="1.5" fill="#64748b" /></g>);
    case "ac": return (<g><rect x="0" y="10" width="64" height="24" rx="6" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" /><line x1="8" y1="28" x2="56" y2="28" stroke="#94a3b8" strokeWidth="2" /><circle cx="54" cy="17" r="2" fill="#22c55e" />{[14, 32, 50].map((x) => <path key={x} d={`M${x} 40 q4 6 0 12 q-4 6 0 8`} fill="none" stroke="#7dd3fc" strokeWidth="2" className="sp-air" />)}</g>);
    case "cooler": return (<g><rect x="12" y="2" width="40" height="58" rx="5" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="2" />{[10, 18, 26, 34].map((y) => <line key={y} x1="18" y1={y} x2="46" y2={y} stroke="#38bdf8" strokeWidth="2" />)}<circle cx="32" cy="48" r="5" fill="#38bdf8" /></g>);
    case "tv": return (<g><rect x="2" y="4" width="60" height="40" rx="3" fill="#0f172a" stroke="#475569" strokeWidth="2" /><rect x="6" y="8" width="52" height="32" rx="1" fill="#1d4ed8" opacity=".75" /><rect x="28" y="44" width="8" height="8" fill="#475569" /><rect x="18" y="52" width="28" height="4" rx="2" fill="#475569" /></g>);
    case "router": return (<g><rect x="10" y="38" width="44" height="16" rx="4" fill="#e2e8f0" stroke="#64748b" strokeWidth="2" /><line x1="18" y1="38" x2="14" y2="20" stroke="#64748b" strokeWidth="3" /><line x1="46" y1="38" x2="50" y2="20" stroke="#64748b" strokeWidth="3" />{[8, 14].map((r) => <path key={r} d={`M${32 - r} ${30 - r / 2} a${r} ${r} 0 0 1 ${2 * r} 0`} fill="none" stroke="#22c55e" strokeWidth="2" />)}<circle cx="20" cy="46" r="2" fill="#22c55e" /></g>);
    case "laptop": return (<g><path d="M12 10 h40 v30 h-40z" fill="#0f172a" stroke="#475569" strokeWidth="2" /><rect x="15" y="13" width="34" height="24" fill="#3b82f6" opacity=".7" /><path d="M4 44 h56 l-4 8 h-48z" fill="#cbd5e1" stroke="#64748b" strokeWidth="2" /></g>);
    case "pc": return (<g><rect x="2" y="8" width="40" height="30" rx="2" fill="#0f172a" stroke="#475569" strokeWidth="2" /><rect x="18" y="38" width="8" height="10" fill="#475569" /><rect x="10" y="48" width="24" height="4" fill="#475569" /><rect x="46" y="14" width="16" height="42" rx="2" fill="#334155" stroke="#475569" strokeWidth="2" /><circle cx="54" cy="22" r="2" fill="#22c55e" /></g>);
    case "washer": return (<g><rect x="6" y="4" width="52" height="56" rx="5" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" /><line x1="6" y1="16" x2="58" y2="16" stroke="#94a3b8" strokeWidth="2" /><circle cx="32" cy="38" r="15" fill="#e0f2fe" stroke="#64748b" strokeWidth="3" /><circle cx="48" cy="10" r="2.5" fill="#64748b" /></g>);
    case "iron": return (<g><path d="M6 50 q4 -22 30 -24 h20 l4 24z" fill="#a5b4fc" stroke="#4f46e5" strokeWidth="2" /><path d="M26 26 q2 -12 16 -12 h12" fill="none" stroke="#4f46e5" strokeWidth="4" strokeLinecap="round" /></g>);
    case "microwave": return (<g><rect x="2" y="16" width="60" height="38" rx="4" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="2" /><rect x="8" y="22" width="36" height="26" rx="2" fill="#475569" /><circle cx="53" cy="28" r="3" fill="#94a3b8" /><circle cx="53" cy="40" r="3" fill="#94a3b8" /></g>);
    case "kettle": return (<g><path d="M18 58 l4 -36 h20 l4 36z" fill="#e2e8f0" stroke="#64748b" strokeWidth="2" /><path d="M46 28 q12 4 6 20" fill="none" stroke="#64748b" strokeWidth="3" /><rect x="22" y="16" width="20" height="6" rx="3" fill="#64748b" /></g>);
    case "pump": return (<g><rect x="6" y="26" width="36" height="26" rx="6" fill="#60a5fa" stroke="#1d4ed8" strokeWidth="2" /><rect x="42" y="32" width="14" height="14" fill="#93c5fd" stroke="#1d4ed8" strokeWidth="2" /><rect x="10" y="52" width="28" height="6" fill="#1e3a8a" /><path d="M56 39 h6 M24 26 v-16 h20" fill="none" stroke="#1d4ed8" strokeWidth="4" /></g>);
    case "geyser": return (<g><rect x="16" y="0" width="32" height="56" rx="16" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" /><circle cx="32" cy="32" r="5" fill="#f97316" /><line x1="24" y1="56" x2="24" y2="60" stroke="#64748b" strokeWidth="3" /><line x1="40" y1="56" x2="40" y2="60" stroke="#64748b" strokeWidth="3" /></g>);
    default: return (<g><rect x="14" y="14" width="36" height="36" rx="8" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" /><circle cx="26" cy="32" r="3" fill="#64748b" /><circle cx="38" cy="32" r="3" fill="#64748b" /></g>);
  }
}

function Panels({ n, x, y, w, h, tilt }: { n: number; x: number; y: number; w: number; h: number; tilt?: boolean }) {
  const shown = Math.min(n, 48);
  const cols = Math.max(1, Math.min(shown, Math.ceil(Math.sqrt((shown * w) / h / 2))));
  const rows = Math.ceil(shown / cols);
  const pw = Math.min((w - (cols - 1) * 4) / cols, 70), ph = Math.min((h - (rows - 1) * (tilt ? 10 : 4)) / rows, pw * 1.7);
  const total = cols * pw + (cols - 1) * 4, x0 = x + (w - total) / 2;
  return (
    <g>
      {Array.from({ length: shown }, (_, i) => {
        const r = Math.floor(i / cols), c = i % cols;
        const px = x0 + c * (pw + 4), py = y + r * (ph + (tilt ? 10 : 4));
        return (
          <g key={i} transform={tilt ? `translate(${px} ${py}) skewX(-12)` : `translate(${px} ${py})`}>
            <rect width={pw} height={ph} rx="1.5" fill={PANEL} stroke="#94a3b8" strokeWidth="1" />
            <line x1={pw / 2} y1="0" x2={pw / 2} y2={ph} stroke={CELL} strokeWidth="1" />
            <line x1="0" y1={ph / 3} x2={pw} y2={ph / 3} stroke={CELL} strokeWidth="1" />
            <line x1="0" y1={(2 * ph) / 3} x2={pw} y2={(2 * ph) / 3} stroke={CELL} strokeWidth="1" />
          </g>
        );
      })}
      {n > shown && <text x={x + w - 4} y={y + h + 18} textAnchor="end" fontSize="16" fontWeight="700" fill={INK}>+{n - shown} more panels</text>}
    </g>
  );
}

export function SystemPicture({ design, sizing: s, mount }: { design: DesignInput; sizing: Sizing; mount: MountType }) {
  const type = design.type;
  const grid = type !== "off-grid";
  const sloped = mount === "sloped" || mount === "tin";
  const ground = mount === "ground";
  const raised = mount === "raised";

  // Group the appliance list by drawing, biggest energy users first
  const groups = new Map<Kind, { qty: number; kwh: number; backup: boolean }>();
  for (const a of design.appliances.filter((a) => a.qty > 0 && a.watts > 0)) {
    const k = KIND[a.key] ?? "plug";
    const g = groups.get(k) ?? { qty: 0, kwh: 0, backup: false };
    g.qty += a.qty; g.kwh += (a.watts * a.qty * (a.dayHours + a.nightHours)) / 1000; g.backup ||= !!a.backup;
    groups.set(k, g);
  }
  const all = [...groups.entries()].sort((a, b) => b[1].kwh - a[1].kwh);
  const SLOTS: [number, number][] = [[200, 368], [200, 470], [200, 566], [722, 368], [722, 470], [722, 566], [330, 566], [606, 566]];
  const shown = all.slice(0, SLOTS.length - (all.length > SLOTS.length ? 1 : 0));
  const extra = all.length - shown.length;

  const inv = { x: 462, y: 372, w: 76, h: 96 };
  const bat = { x: 432, y: 540, w: 136, h: 60 };
  const title = type === "on-grid" ? "ON-GRID SOLAR SYSTEM" : type === "hybrid" ? "HYBRID SOLAR SYSTEM" : "OFF-GRID SOLAR SYSTEM";
  const volts = design.site?.phase === "three" ? "400 V three-phase" : "230 V single-phase";

  // House shape
  const roofY = 312;
  return (
    <div className="overflow-x-auto">
    <svg viewBox="0 0 1000 780" className="h-auto w-full min-w-[680px] sm:min-w-0" role="img" aria-label={`${title}: ${s.pvKw} kW, ${s.panels} panels of ${s.panelW} W, ${s.inverterKw} kW inverter${s.batteryKwh ? `, ${s.batteryKwh} kWh battery` : ""}, powering ${all.map(([k, g]) => `${g.qty} ${LABEL[k][g.qty === 1 ? 0 : 1]}`).join(", ")}`}>
      <defs>
        <linearGradient id="sp-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bfdbfe" /><stop offset="1" stopColor="#e0f2fe" /></linearGradient>
        <linearGradient id="sp-inv" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#e2e8f0" /></linearGradient>
      </defs>
      <rect width="1000" height="780" fill="url(#sp-sky)" />
      {/* sun and clouds */}
      <g className="sp-sun" style={{ transformOrigin: "905px 78px" }}>{Array.from({ length: 12 }, (_, i) => <line key={i} x1="905" y1="30" x2="905" y2="14" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" transform={`rotate(${i * 30} 905 78)`} />)}</g>
      <circle cx="905" cy="78" r="34" fill="#fbbf24" />
      {[[620, 70, 1], [760, 210, 0.8], [150, 250, 0.9]].map(([x, y, k], i) => (
        <g key={i} fill="#ffffff" opacity=".9" transform={`translate(${x} ${y}) scale(${k})`}><ellipse cx="0" cy="0" rx="44" ry="16" /><ellipse cx="-26" cy="4" rx="26" ry="12" /><ellipse cx="28" cy="4" rx="30" ry="12" /></g>
      ))}
      {/* title */}
      <text x="40" y="70" fontSize="40" fontWeight="900" fill="#0f172a" letterSpacing="-1">{title}</text>
      <text x="40" y="108" fontSize="24" fontWeight="600" fill="#334155">{s.pvKw} kW · {volts}</text>
      <text x="40" y="138" fontSize="20" fill="#475569">{design.city}{design.site?.area ? ` · ${design.site.area}` : ""}</text>

      <g transform="translate(0 60)">
      {/* ground and trees */}
      <rect x="0" y="640" width="1000" height="80" fill="#5b8c5a" />
      <rect x="0" y="636" width="1000" height="8" fill="#6fa36d" />
      {[[48, 600], [96, 612]].map(([x, y], i) => <g key={i}><rect x={x - 3} y={y} width="6" height={640 - y} fill="#5b4636" /><circle cx={x} cy={y - 14} r={20 - i * 4} fill="#3f7d3c" /></g>)}

      {/* house */}
      {sloped ? (
        <polygon points={`140,${roofY + 22} 500,${roofY - 150} 860,${roofY + 22}`} fill="#ffffff" stroke="#e2e8f0" strokeWidth="6" />
      ) : (
        <rect x="140" y={roofY - 18} width="720" height="24" rx="3" fill="#ffffff" stroke="#e2e8f0" strokeWidth="4" />
      )}
      <rect x="150" y={roofY} width="700" height="330" fill="#ffffff" />
      <rect x="166" y={roofY + 16} width="668" height="308" fill="#cfe5f7" />
      <rect x="166" y={roofY + 314} width="668" height="10" fill="#b6d4ee" />

      {/* panels */}
      {sloped && <g transform={`translate(520 ${roofY - 128}) rotate(24.6)`}><Panels n={s.panels} x={0} y={0} w={330} h={64} /></g>}
      {!sloped && !ground && (
        <g>
          {raised && (
            <g>
              {[250, 400, 600, 750].map((x) => <line key={x} x1={x} y1={roofY - 18} x2={x} y2={roofY - 108} stroke="#64748b" strokeWidth="5" />)}
              <line x1="236" y1={roofY - 108} x2="764" y2={roofY - 108} stroke="#64748b" strokeWidth="5" />
              <rect x="300" y={roofY - 66} width="56" height="48" rx="8" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" />
              <text x="328" y={roofY - 36} textAnchor="middle" fontSize="11" fill="#64748b">tank</text>
            </g>
          )}
          <Panels n={s.panels} x={230} y={raised ? roofY - 222 : roofY - 132} w={540} h={raised ? 108 : 108} tilt />
          {!raised && [300, 500, 700].map((x) => <line key={x} x1={x} y1={roofY - 22} x2={x - 12} y2={roofY - 40} stroke="#64748b" strokeWidth="3" />)}
        </g>
      )}
      {ground && (
        <g>
          <Panels n={s.panels} x={20} y={520} w={110} h={86} tilt />
          <line x1="24" y1="640" x2="128" y2="640" stroke="#64748b" strokeWidth="4" />
        </g>
      )}
      <text x={ground ? 22 : sloped ? 700 : 790} y={ground ? 506 : sloped ? roofY - 140 : raised ? roofY - 232 : roofY - 142} fontSize="18" fontWeight="800" fill="#0f172a" textAnchor={ground ? "start" : sloped ? "start" : "start"}>
        <tspan>{s.panels} x {s.panelW} W</tspan><tspan x={ground ? 22 : sloped ? 700 : 790} dy="22" fontSize="15" fontWeight="600" fill="#334155">mono panels{raised ? ", raised" : ""}</tspan>
      </text>

      {/* wires: panels to inverter, inverter to appliances */}
      <g fill="none" stroke={WIRE} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="sp-wire">
        <path d={ground ? `M110 560 H150 M166 560 H200 V420 H${inv.x}` : `M500 ${sloped ? roofY - 60 : roofY - 22} V${inv.y}`} />
        {shown.map(([k], i) => {
          const [sx, sy] = SLOTS[i];
          const left = sx < 500;
          const fromX = left ? inv.x : inv.x + inv.w;
          const busX = left ? 330 : 670;
          const endX = left ? sx + 70 : sx - 6;
          return <path key={k} d={`M${fromX} ${inv.y + 40 + (i % 3) * 10} H${busX} V${sy + 30} H${endX}`} />;
        })}
        {s.batteryKwh > 0 && <path d={`M${inv.x + inv.w / 2} ${inv.y + inv.h} V${bat.y}`} stroke="#16a34a" />}
        {grid && <path d={`M${inv.x + inv.w} ${inv.y + 18} H820 V${roofY + 40} H870`} stroke="#f97316" />}
      </g>

      {/* appliances */}
      {shown.map(([k, g], i) => {
        const [x, y] = SLOTS[i];
        return (
          <g key={k} transform={`translate(${x} ${y})`}>
            <Appliance kind={k} />
            <text x="32" y="80" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>{g.qty > 1 ? `${g.qty} ${LABEL[k][1]}` : `1 ${LABEL[k][0]}`}</text>
            {(type === "off-grid" || (type === "hybrid" && g.backup)) && <g transform="translate(54 -6)"><rect width="18" height="11" rx="2" fill="#16a34a" /><rect x="18" y="3" width="3" height="5" fill="#16a34a" /><title>Runs on battery during load shedding</title></g>}
          </g>
        );
      })}
      {extra > 0 && <text x="634" y="610" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>+{extra} more</text>}
      {all.length === 0 && <text x="500" y="560" textAnchor="middle" fontSize="18" fill="#475569">Add appliances to see them here</text>}

      {/* inverter */}
      <g>
        <rect x={inv.x} y={inv.y} width={inv.w} height={inv.h} rx="8" fill="url(#sp-inv)" stroke="#94a3b8" strokeWidth="2" />
        <rect x={inv.x + inv.w - 22} y={inv.y} width="22" height={inv.h} rx="6" fill="#0f172a" />
        <rect x={inv.x + 12} y={inv.y + 22} width="30" height="18" rx="2" fill="#0f172a" /><rect x={inv.x + 15} y={inv.y + 25} width="24" height="12" fill="#22d3ee" opacity=".8" />
        <circle cx={inv.x + 18} cy={inv.y + 56} r="3" fill="#22c55e" /><circle cx={inv.x + 28} cy={inv.y + 56} r="3" fill="#f59e0b" />
        <path d={`M${inv.x + 54} ${inv.y - 16} a10 10 0 0 1 16 0 M${inv.x + 50} ${inv.y - 22} a16 16 0 0 1 24 0`} fill="none" stroke="#22c55e" strokeWidth="3" strokeLinecap="round"><title>App monitoring over Wi-Fi</title></path>
        <text x={inv.x + inv.w / 2} y={inv.y + inv.h + 22} textAnchor="middle" fontSize="16" fontWeight="800" fill={INK} paintOrder="stroke" stroke="#e0f2fe" strokeWidth="5">{inverterText(s)}</text>
        <text x={inv.x + inv.w / 2} y={inv.y + inv.h + 40} textAnchor="middle" fontSize="13" fill="#334155" paintOrder="stroke" stroke="#e0f2fe" strokeWidth="5">{type} inverter</text>
      </g>

      {/* battery */}
      {s.batteryKwh > 0 ? (
        <g>
          <rect x={bat.x} y={bat.y} width={bat.w} height={bat.h} rx="6" fill="#1e293b" stroke="#475569" strokeWidth="2" />
          <rect x={bat.x + 10} y={bat.y + 10} width="44" height="18" rx="2" fill="#38bdf8" opacity=".85" />
          {[0, 1, 2, 3].map((i) => <rect key={i} x={bat.x + 66 + i * 14} y={bat.y + 12} width="9" height="14" rx="1.5" fill="#22c55e" className="sp-charge" style={{ animationDelay: `${i * 0.25}s` }} />)}
          <rect x={bat.x + 10} y={bat.y + 36} width="10" height="14" rx="2" fill="#dc2626" /><rect x={bat.x + bat.w - 20} y={bat.y + 36} width="10" height="14" rx="2" fill="#dc2626" />
          <text x="500" y={bat.y + bat.h + 22} textAnchor="middle" fontSize="16" fontWeight="800" fill={INK}>{s.batteryKwh} kWh</text>
          <text x="500" y={bat.y + bat.h + 38} textAnchor="middle" fontSize="13" fill="#334155">LiFePO4 battery</text>
        </g>
      ) : (
        <text x="500" y={bat.y + 30} textAnchor="middle" fontSize="14" fill="#475569">No battery (on-grid)</text>
      )}

      {/* grid connection */}
      {grid && (
        <g>
          <rect x="866" y={roofY + 24} width="34" height="40" rx="4" fill="#f8fafc" stroke="#f97316" strokeWidth="2" />
          <text x="883" y={roofY + 50} textAnchor="middle" fontSize="11" fontWeight="700" fill="#c2410c">kWh</text>
          <line x1="900" y1={roofY + 44} x2="948" y2={roofY + 44} stroke="#f97316" strokeWidth="4" className="sp-wire" />
          <rect x="944" y="250" width="10" height="390" fill="#78716c" /><rect x="922" y="262" width="54" height="8" fill="#78716c" />
          <text x="949" y="244" textAnchor="middle" fontSize="13" fontWeight="700" fill="#7c2d12">grid</text>
          <text x="883" y={roofY + 84} textAnchor="middle" fontSize="12" fill="#7c2d12">net meter</text>
        </g>
      )}
      </g>
    </svg>
    </div>
  );
}
