import { DEFAULT_PANEL_W, PERFORMANCE_RATIO, SQFT_PER_PANEL, type SolarRates } from "./solar";

/** Indicative numbers for a commercial or industrial plant, 25 kW to 1 MW. */
export function industrialEstimate(kw: number, psh: number, rates: SolarRates) {
  const panels = Math.ceil((kw * 1000) / DEFAULT_PANEL_W);
  const equipment = Math.round(kw * (rates.panelPerWatt * 1000 + rates.industrialOtherPerKw));
  const fees = rates.netBilling + (kw > 25 ? kw * rates.nepraFeePerKwAbove25 : 0);
  const monthlyUnits = Math.round(kw * psh * PERFORMANCE_RATIO * 30);
  return {
    kw, panels, roofSqft: panels * SQFT_PER_PANEL,
    landAcres: Math.round(((panels * 2.6 * 2.2) / 4047) * 100) / 100, // ground mount with row spacing
    monthlyUnits, total: equipment + fees, perKw: Math.round((equipment + fees) / kw),
  };
}
