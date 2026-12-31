import { BatteryCharging, Bath, Cable, CookingPot, Droplets, Fan, Flame, Gauge, Lightbulb, Plug, ShieldCheck, ShowerHead, Toilet, ToggleRight, Tv, Waves, Wrench, Zap, type LucideIcon } from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  zap: Zap, fan: Fan, light: Lightbulb, plug: Plug, cable: Cable, breaker: ToggleRight, toggle: ToggleRight, battery: BatteryCharging, tv: Tv,
  shield: ShieldCheck, gauge: Gauge, motor: Droplets, drop: Droplets, waves: Waves, flame: Flame, tap: Droplets, shower: ShowerHead, bath: Bath, toilet: Toilet, kitchen: CookingPot,
};
export function ServiceIcon({ name, className }: { name: string; className?: string }) { const I = ICONS[name] ?? Wrench; return <I className={className} />; }
