/**
 * Site check: can this home take the system it asked for, and what does the installation need?
 * Pure rules, so the design page, the quote and the admin all show the same answer.
 */
import { CITIES, MOUNT_NAME, SQFT_PER_PANEL, mountFor, nearestCity, type DesignInput, type MountType, type Sizing } from "./solar";

export type CheckStatus = "ok" | "warn" | "bad";
export interface CheckItem { status: CheckStatus; title: string; detail: string }
export interface SiteResult {
  verdict: "yes" | "changes" | "no";
  headline: string;
  mount: MountType;
  tiltDeg: number;
  usableSqft: number | null;
  neededSqft: number;
  maxPanels: number | null;
  items: CheckItem[];
}

/** Share of the roof that can actually hold panels, after edges, stairs and walkways. */
const USABLE: Record<string, number> = { flat: 0.8, sloped: 0.45, tin: 0.7, ground: 1, unknown: 0.75 };

export function checkSite(design: DesignInput, s: Sizing): SiteResult {
  const site = design.site;
  const items: CheckItem[] = [];
  const add = (status: CheckStatus, title: string, detail: string) => items.push({ status, title, detail });
  const city = CITIES.find((c) => c.name === design.city) ?? CITIES[0];
  const mount = mountFor(site);
  const tiltDeg = Math.round(city.lat - 5);
  const raisedFactor = mount === "raised" ? 1.15 : 1; // panels can sit above tanks, stairs and parapets
  const neededSqft = s.panels * SQFT_PER_PANEL;

  // Location
  if (site?.lat !== undefined && site.lng !== undefined) {
    const { city: near, km } = nearestCity(site.lat, site.lng);
    if (near.name !== city.name) add("warn", "Location", `Your pin is closest to ${near.name} (${km} km), but the design uses ${city.name}. Pick ${near.name} above for the right sun hours.`);
    else if (km > 120) add("warn", "Location", `You're about ${km} km from ${near.name}. We used its sun hours (${near.psh} a day) and will confirm them for your exact spot at the survey.`);
    else add("ok", "Location", `${site.area ? `${site.area}, ` : ""}${near.name}: about ${near.psh} peak sun hours a day, panels tilted about ${tiltDeg}° facing south.`);
  } else {
    add("ok", "Location", `${site?.area ? `${site.area}, ` : ""}${city.name}: about ${city.psh} peak sun hours a day, panels tilted about ${tiltDeg}° facing south.`);
  }

  // Roof space
  let usableSqft: number | null = null, maxPanels: number | null = null;
  if (site?.roofSqft) {
    usableSqft = Math.round(site.roofSqft * (USABLE[site.roof] ?? 0.75) * raisedFactor);
    maxPanels = Math.floor(usableSqft / SQFT_PER_PANEL);
    if (neededSqft <= usableSqft) add("ok", "Roof space", `${s.panels} panels need about ${neededSqft} sq ft. Your roof has about ${usableSqft} sq ft usable, so it fits.`);
    else if (neededSqft <= usableSqft * 1.2) add("warn", "Roof space", `Tight: ${s.panels} panels need about ${neededSqft} sq ft and you have about ${usableSqft}. Higher-wattage panels (650-720 W)${mount === "flat" ? " or a raised structure over the tanks and stairs" : ""} would make it fit.`);
    else add("bad", "Roof space", `Room for about ${maxPanels} panels (${((maxPanels * s.panelW) / 1000).toFixed(1)} kW), not ${s.panels}. Options: a smaller system, a raised structure over roof obstacles, a ground mount, or a porch or car-parking shade.`);
  } else {
    add("warn", "Roof space", `${s.panels} panels need about ${neededSqft} sq ft of shade-free roof. Add your roof size to check it fits.`);
  }

  // Structure
  const why: Record<MountType, string> = {
    flat: "Standard tilted frames, anchored to the roof slab and sealed so the roof doesn't leak.",
    raised: site?.floodRisk ? "Raised because of the flood risk: panels, cables and the inverter stay well above water." : "Raised so you can keep using the roof underneath, and panels sit clear of water tanks and parapet shade.",
    tin: "Bolted to the roof purlins with rails. We check the sheet and purlins can carry the weight before fitting.",
    sloped: "Fixed flush on the south-facing side of the roof. Only that side is used, so space is limited.",
    ground: "Frames on concrete footings in open ground, with a fence or wall to protect them.",
  };
  add(mount === "raised" || mount === "tin" ? "warn" : "ok", MOUNT_NAME[mount], why[mount]);
  if (site?.roofInUse && mount === "flat") add("warn", "Using the roof", "You said the roof is in use. Without a raised structure the panels will take that space.");

  // Shade
  if (site?.shade === "some") add("warn", "Shade", "Some shade from trees, tanks or a taller building can cut a whole row's output. We'll lay panels out around it, and may suggest optimisers.");
  if (site?.shade === "heavy") add("bad", "Shade", "Heavy shade: this roof would produce much less than designed. A ground mount, another roof or a raised structure above the shade is needed.");

  // Building
  if (site && site.floors >= 4) add("warn", "Tall building", `${site.floors} storeys: stronger anchoring for wind and a lift or crane for the panels. Adds a little to the cost.`);
  if (site?.roofOld) add("warn", "Roof condition", "Fix cracks and waterproof the roof before the panels go on. They stay for 25 years.");

  // Climate
  if (city.coastal) add("warn", "Sea air", "Salty air corrodes ordinary steel. We use hot-dip galvanised frames and stainless steel bolts.");
  if (city.smog) add("warn", "Winter smog and fog", "Expect clearly lower output in December and January. A battery or the grid covers the gap.");
  if (city.dust) add("warn", "Dust", "Clean the panels every one or two weeks in dry months. A water tap on the roof makes it easy.");
  if (city.cold) add("ok", "Cold, sunny climate", "Panels work better in cold sun, so output is high. Frames are set steep enough for snow to slide off.");

  // Grid connection and approvals
  if (design.type === "off-grid") {
    add("ok", "Approvals", "Off-grid systems need no approval from your electricity company or NEPRA.");
  } else {
    if (site?.phase === "single") add("warn", "Three-phase connection", "Net billing needs a three-phase connection and a three-phase inverter. Ask your DISCO to upgrade your meter; we can file it for you.");
    if (site?.phase === "unknown" && s.pvKw > 5) add("warn", "Connection type", "Check whether your meter is single or three phase. Net billing needs three phase.");
    if (site?.sanctionedKw) {
      if (s.pvKw > site.sanctionedKw) add("warn", "Sanctioned load", `A grid-connected system can't be bigger than your sanctioned load (${site.sanctionedKw} kW on your bill). Apply for a load extension, or keep the system at ${site.sanctionedKw} kW.`);
      else add("ok", "Sanctioned load", `${s.pvKw} kW is within your sanctioned load of ${site.sanctionedKw} kW.`);
    } else add("warn", "Sanctioned load", "Your system can't be bigger than the sanctioned load on your bill. Add it so we can check.");
    if (s.pvKw > 1000) add("bad", "Size limit", "Net billing covers systems up to 1 MW. Larger plants need a different licence.");
    else if (s.pvKw > 25) add("warn", "NEPRA fee", "Systems above 25 kW pay a one-time NEPRA fee of Rs 1,000 per kW (included in the quote).");
    else add("ok", "Approvals", "Up to 25 kW: no NEPRA licence or fee. We file the net billing application with your DISCO.");
  }

  const bad = items.some((i) => i.status === "bad");
  const warns = items.filter((i) => i.status === "warn" && !["Winter smog and fog", "Dust", "Sea air"].includes(i.title)).length;
  const verdict = bad ? "no" : warns ? "changes" : "yes";
  const headline = verdict === "yes" ? "Yes, your home can take this system." : verdict === "changes" ? "Yes, with the changes below." : "Not as designed. See what would make it work.";
  return { verdict, headline, mount, tiltDeg, usableSqft, neededSqft, maxPanels, items };
}
