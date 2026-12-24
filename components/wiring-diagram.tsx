import { inverterText, type DesignInput, type Sizing } from "@/lib/solar";

type Side = "l" | "r" | "t" | "b";
type Box = { id: string; col: number; row: number; title: string; sub: string; tone: string };
type Link = { from: [string, Side]; to: [string, Side]; label: string; color: string; via?: [number, number][] };

const W = 210, H = 84, COL = 280, ROW = 180, X0 = 30, Y0 = 40;

/** How the parts connect, from the panels to the appliances and the grid, for the customer's system type. */
export function WiringDiagram({ design, sizing: s }: { design: DesignInput; sizing: Sizing }) {
  const grid = design.type !== "off-grid";
  const battery = s.batteryKwh > 0;
  const three = design.site?.phase === "three";
  const boxes: Box[] = [
    { id: "pv", col: 0, row: 0, title: "Solar panels", sub: `${s.panels} × ${s.panelW} W = ${s.pvKw} kW`, tone: "#1e293b" },
    { id: "dc", col: 1, row: 0, title: "DC protection", sub: "isolator switch + surge", tone: "#0369a1" },
    { id: "inv", col: 2, row: 0, title: `${inverterText(s)} inverter`, sub: `${design.type}, ${three ? "three-phase" : "single-phase"}`, tone: "#ca8a04" },
    { id: "ac", col: 3, row: 0, title: "AC protection", sub: "breaker + surge", tone: "#0369a1" },
    { id: "db", col: 3, row: 1, title: "Distribution board", sub: "your existing DB", tone: "#475569" },
    { id: "home", col: 3, row: 2, title: "Your appliances", sub: `up to ${(s.runningW / 1000).toFixed(1)} kW at once`, tone: "#16a34a" },
  ];
  if (battery) boxes.push({ id: "bat", col: 2, row: 1, title: `${s.batteryKwh} kWh battery`, sub: "LiFePO4 with BMS", tone: "#15803d" });
  if (grid) {
    boxes.push({ id: "grid", col: 0, row: 2, title: "DISCO grid", sub: "buys your extra units", tone: "#9a3412" });
    boxes.push({ id: "meter", col: 1, row: 2, title: "Net meter", sub: "two-way, from your DISCO", tone: "#c2410c" });
  }
  const pos = (b: Box) => ({ x: X0 + b.col * COL, y: Y0 + b.row * ROW });
  const at = (id: string) => boxes.find((b) => b.id === id)!;
  const point = (id: string, side: Side): [number, number] => {
    const { x, y } = pos(at(id));
    return side === "l" ? [x, y + H / 2] : side === "r" ? [x + W, y + H / 2] : side === "t" ? [x + W / 2, y] : [x + W / 2, y + H];
  };
  const gapX = X0 + 3 * COL - (COL - W) / 2; // the free lane just left of the last column
  const links: Link[] = [
    { from: ["pv", "r"], to: ["dc", "l"], label: "DC cable", color: "#1d7fd1" },
    { from: ["dc", "r"], to: ["inv", "l"], label: "DC", color: "#1d7fd1" },
    { from: ["inv", "r"], to: ["ac", "l"], label: "AC out", color: "#ca8a04" },
    { from: ["ac", "b"], to: ["db", "t"], label: "AC", color: "#ca8a04" },
    { from: ["db", "b"], to: ["home", "t"], label: "house circuits", color: "#16a34a" },
  ];
  if (battery) links.push({ from: ["inv", "b"], to: ["bat", "t"], label: "battery cable + BMS link", color: "#15803d" });
  if (grid) {
    links.push({ from: ["grid", "r"], to: ["meter", "l"], label: "supply", color: "#f97316" });
    const [, my] = point("meter", "r"), [, dy] = point("db", "l");
    links.push({ from: ["meter", "r"], to: ["db", "l"], label: "import / export", color: "#f97316", via: [[gapX, my], [gapX, dy]] });
  }
  const height = Y0 + 2 * ROW + H + 80;
  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${X0 * 2 + 3 * COL + W} ${height}`} className="h-auto w-full min-w-[720px] sm:min-w-0" role="img" aria-label={`Wiring: panels, DC protection, ${s.inverterKw} kW inverter${battery ? ", battery" : ""}, AC protection, distribution board and appliances${grid ? ", net meter and grid" : ""}`}>
        <defs><marker id="wd-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10z" fill="#64748b" /></marker></defs>
        {links.map((l, i) => {
          const a = point(...l.from), b = point(...l.to);
          const pts = [a, ...(l.via ?? []), b];
          // label on the longest straight piece, above a level piece or beside an upright one
          let k = 0, best = -1;
          for (let j = 0; j < pts.length - 1; j++) { const d = Math.hypot(pts[j + 1][0] - pts[j][0], pts[j + 1][1] - pts[j][1]); if (d > best) { best = d; k = j; } }
          const [p, q] = [pts[k], pts[k + 1]];
          const level = p[1] === q[1];
          return (
            <g key={i}>
              <polyline points={pts.map((t) => t.join(",")).join(" ")} fill="none" stroke={l.color} strokeWidth="4" strokeLinejoin="round" className="sp-wire" markerEnd="url(#wd-arrow)" />
              {l.label && <text x={(p[0] + q[0]) / 2 + (level ? 0 : 10)} y={(p[1] + q[1]) / 2 + (level ? -10 : 4)} textAnchor={level ? "middle" : "start"} fontSize="13" fontWeight="600" fill="#475569" paintOrder="stroke" stroke="#ffffff" strokeWidth="4">{l.label}</text>}
            </g>
          );
        })}
        {boxes.map((b, i) => {
          const { x, y } = pos(b);
          return (
            <g key={b.id}>
              <rect x={x} y={y} width={W} height={H} rx="12" fill="#ffffff" stroke={b.tone} strokeWidth="2.5" />
              <rect x={x} y={y} width="8" height={H} rx="4" fill={b.tone} />
              <circle cx={x} cy={y} r="13" fill={b.tone} stroke="#ffffff" strokeWidth="3" />
              <text x={x} y={y + 4.5} textAnchor="middle" fontSize="12" fontWeight="800" fill="#ffffff">{i + 1}</text>
              <text x={x + 22} y={y + 36} fontSize="17" fontWeight="800" fill="#0f172a">{b.title}</text>
              <text x={x + 22} y={y + 60} fontSize="13" fill="#475569">{b.sub}</text>
            </g>
          );
        })}
        <g transform={`translate(${X0} ${height - 46})`}>
          <path d="M16 0 v18 M2 18 h28 M7 25 h18 M12 32 h8" stroke="#475569" strokeWidth="3" fill="none" />
          <text x="44" y="22" fontSize="14" fill="#475569">Panel frames, inverter and DB earthed to an earth pit. Surge protection on both the DC and AC side.</text>
        </g>
      </svg>
    </div>
  );
}
