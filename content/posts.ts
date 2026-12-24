/**
 * Solar blog. Every post is a short summary written for this site, with links to the reporting it is based on.
 * To add a post, copy one of the objects below, give it a new slug and put it at the top of the list.
 */
export type PostCategory = "net-billing" | "policy" | "imports" | "government" | "projects" | "inverters" | "prices" | "guides";

export const CATEGORY_LABEL: Record<PostCategory, string> = {
  "net-billing": "Net metering & billing",
  policy: "Government policy",
  imports: "Imports & market",
  government: "Government projects",
  projects: "Unique projects",
  inverters: "New inverters & batteries",
  prices: "Prices",
  guides: "Guides",
};

export type Block =
  | { p: string }
  | { h: string }
  | { list: string[] }
  | { note: string }
  | { table: { head: string[]; rows: string[][] } };

export interface Source { title: string; publisher: string; date: string; url: string }

export interface Post {
  slug: string;
  title: string;
  category: PostCategory;
  date: string; // when we published it
  summary: string;
  body: Block[];
  sources: Source[];
}

export const POSTS: Post[] = [
  {
    slug: "solar-prices-pakistan-december-2026",
    title: "Solar panel, inverter and battery prices in December 2026",
    category: "prices",
    date: "2026-12-22",
    summary: "Tier-1 panels sell for roughly Rs 39 to 50 a watt this month. Here is what that means for a complete system.",
    body: [
      { p: "Panels in Pakistan are sold by the watt, so a 585 W panel at Rs 45 a watt costs about Rs 26,300. Two price surveys taken in early December put most Tier-1 brands between Rs 39 and Rs 50 a watt, depending on the brand, whether the panel is N-type or bifacial, and which city you buy in." },
      { table: { head: ["Brand (early December 2026)", "Rs per watt"], rows: [["Longi", "about 49"], ["Jinko", "about 49.5"], ["JA Solar", "about 47.5"], ["Canadian Solar", "about 49"], ["Trina", "about 46.5"], ["Lower-priced surveys of the same brands", "39 to 46.75"]] } },
      { p: "Prices have climbed through 2026. Panels that sold for about Rs 22 a watt in late 2025 reached about Rs 33 by January, and traders raised prices again in June while the budget was being debated. Older P-type and clearance stock still sells below Rs 37 a watt, but it usually carries a weaker warranty." },
      { h: "Complete systems" },
      { list: [
        "A 10 kW on-grid system without batteries is quoted at about Rs 1.1 to 1.9 million installed. One Karachi retailer listed a 10 kW on-grid package at Rs 1.6 million on 18 December.",
        "A 10 kW hybrid system with lithium batteries is quoted at about Rs 2 to 3 million, depending on battery size.",
        "A 10 kW single-phase hybrid inverter from Solis or GoodWe sells for about Rs 390,000.",
        "Entry-level 10 kWh lithium (LiFePO4) batteries start around Rs 195,000 to 260,000; well-known brands cost about twice that.",
      ] },
      { note: "Our calculator prices every design from these market rates. The final price is fixed after the free site survey." },
    ],
    sources: [
      { title: "Solar panel price today", publisher: "UrduPoint", date: "10 Dec 2026", url: "https://www.urdupoint.com/business/solar-panel-price.html" },
      { title: "Solar panel prices in Pakistan: latest rates revealed", publisher: "The Pakistan Connect", date: "6 Dec 2026", url: "https://thepakistanconnect.com/solar-panel-prices-in-pakistan-latest-rates-revealed/" },
      { title: "Solar panel prices surge at start of the year", publisher: "The Express Tribune", date: "18 Jan 2026", url: "https://tribune.com.pk/story/2587707/solar-panel-prices-surge-at-start-of-the-year" },
      { title: "Solar panel price in Pakistan today: buyer guide", publisher: "PhoneWorld", date: "2026", url: "https://www.phoneworld.com.pk/solar-panel-price-in-pakistan-today-updated-rates/" },
      { title: "How much does a 10kW solar system cost in 2026", publisher: "Powerhouse Express", date: "2026", url: "https://powerhouseexpress.com.pk/blogs/news/10kw-solar-system-cost-in-2026" },
      { title: "10kW solar system price in Pakistan", publisher: "W11Stop", date: "18 Dec 2026", url: "https://w11stop.com/solar/10kw-solar-system-price-in-pakistan" },
      { title: "Solis 10kW single phase hybrid inverter (LV)", publisher: "W11Stop", date: "2026", url: "https://w11stop.com/solar/solar-inverters/solis-10kw-lv-single-phase-hybrid-solar-inverter" },
      { title: "Estimated cost of a 10kWh home battery system in Pakistan", publisher: "Feroze Power", date: "2026", url: "https://www.ferozepower.com/?p=20204" },
    ],
  },
  {
    slug: "net-metering-ends-net-billing-2026",
    title: "Net metering is over: what NEPRA's net billing rules mean for your home",
    category: "net-billing",
    date: "2026-12-21",
    summary: "Since February 2026 new solar users sell surplus power far cheaper than they buy it. That changes how a system should be sized.",
    body: [
      { p: "On 9 February 2026 NEPRA notified the Prosumer Regulations 2026. They replaced the 2015 net metering rules, under which every unit you exported cancelled out a unit you imported. Under net billing, the units you export and the units you import are priced separately." },
      { h: "What changed" },
      { list: [
        "New users are paid much less for exported units: the notified rate was reported at Rs 8.13 a unit, and earlier discussions put it near Rs 11, against about Rs 26 under the old regime. Grid power still costs Rs 40 or more a unit.",
        "New agreements run for five years instead of seven.",
        "Prosumers pay for their own interconnection, including the meter and any grid upgrade.",
        "The first notification moved existing users to net billing too. After a public backlash and an appeal ordered by the prime minister, existing users keep their current terms until their agreements expire.",
      ] },
      { h: "What it means when you design a system" },
      { p: "Selling power back is now worth roughly a fifth of buying it, so every unit you use yourself saves far more than a unit you export. Size the panels for what your home uses, move heavy loads such as washing, ironing and water pumping into daylight hours, and consider a battery so evening use comes from your own panels instead of the grid." },
      { note: "Our calculator assumes net billing for new connections. You can change the buyback rate and your grid price per unit to match your bill." },
    ],
    sources: [
      { title: "Nepra pulls the plug on net-metering", publisher: "Dawn", date: "Feb 2026", url: "https://www.dawn.com/news/1972203" },
      { title: "Pakistan's power regulator ends net metering for new solar consumers", publisher: "Profit", date: "10 Feb 2026", url: "https://profit.pakistantoday.com.pk/2026/02/10/pakistans-power-regulator-ends-net-metering-for-solar-consumers-shifts-to-net-billing-model" },
      { title: "How much will solar users earn now as Nepra cuts net billing rates?", publisher: "Dunya News", date: "2026", url: "https://dunyanews.tv/en/Business/934580-how-much-will-solar-users-earn-now-as-nepra-cuts-net-billing-rates" },
      { title: "Pakistan overhauls rooftop solar policy", publisher: "Arab News", date: "2026", url: "https://www.arabnews.pk/pakistan/pakistan-overhauls-rooftop-solar-policy-cuts-rates-for-excess-power-sold-to-grid-2632420" },
      { title: "PM orders Nepra appeal to protect existing solar users", publisher: "The Express Tribune", date: "Feb 2026", url: "https://tribune.com.pk/story/2591960/pm-orders-nepra-appeal-to-protect-existing-solar-users-after-net-metering-overhaul" },
      { title: "NEPRA weighs fixed monthly charges after net metering changes", publisher: "The Express Tribune", date: "11 Feb 2026", url: "https://tribune.com.pk/story/2591943/nepra-weighs-fixed-monthly-charges-for-small-power-consumers-after-net-metering-changes" },
    ],
  },
  {
    slug: "nepra-licence-fee-25kw-u-turn",
    title: "No licence and no fee for home systems up to 25 kW",
    category: "policy",
    date: "2026-12-20",
    summary: "In April NEPRA briefly charged every new solar user Rs 1,000 per kW, then dropped the fee for systems up to 25 kW.",
    body: [
      { p: "In late April 2026 NEPRA said every new grid-connected solar user, whatever the size of the system, needed its approval and had to pay a processing fee of Rs 1,000 for each kilowatt. Under the 2015 rules, systems up to 25 kW had been approved by the local distribution company without any fee." },
      { p: "Two days of confusion followed. NEPRA clarified that off-grid systems need no approval at all, and the Power Division asked the regulator to return to the old arrangement for small systems. On 28 April NEPRA withdrew both the licence and the fee for systems up to 25 kW, with effect back to 9 February 2026." },
      { h: "Where things stand" },
      { list: [
        "Up to 25 kW (almost every home): no NEPRA licence and no fee; apply through your distribution company.",
        "Above 25 kW: a one-time fee of Rs 1,000 per kW.",
        "Off-grid systems, with no connection to the grid: no approval needed.",
      ] },
    ],
    sources: [
      { title: "NEPRA ends free solar setup, imposes Rs1,000/kW fee", publisher: "Profit", date: "23 Apr 2026", url: "https://profit.pakistantoday.com.pk/2026/04/23/nepra-ends-free-solar-setup-imposes-rs1000-kw-fee-for-all-consumers-in-major-policy-shift/" },
      { title: "Nepra clarifies no approval needed for off-grid solar", publisher: "Profit", date: "25 Apr 2026", url: "https://profit.pakistantoday.com.pk/2026/04/25/nepra-clarifies-no-approval-needed-for-off-grid-solar" },
      { title: "Nepra abolishes licence requirement, fee for small solar users", publisher: "Dawn", date: "28 Apr 2026", url: "https://www.dawn.com/news/1995812" },
      { title: "Nepra scraps fees, restores licence exemption for solar users below 25kW", publisher: "The Express Tribune", date: "28 Apr 2026", url: "https://tribune.com.pk/story/2605296/nepra-scraps-fees-restores-licence-exemption-for-solar-users-below-25kw" },
    ],
  },
  {
    slug: "budget-2026-27-solar-tax",
    title: "Budget 2026-27: the tax on solar panels stays at 10%",
    category: "policy",
    date: "2026-12-19",
    summary: "A rise to 18% sales tax was floated before the budget and pushed prices up, but the final budget left solar taxes unchanged.",
    body: [
      { p: "Imported solar panels were tax-free until the 2025-26 budget, which first proposed an 18% sales tax and then settled on 10%. The government said the tax was meant to put imported panels on the same footing as locally assembled ones." },
      { p: "Before the 2026-27 budget, reports said the government was considering raising the rate from 10% to 18% as part of its revenue measures. Traders in Karachi raised panel prices by several thousand rupees in early June in anticipation." },
      { p: "The budget presented on 12 June kept the existing structure. The FBR chairman said in the technical briefing that no new taxes had been placed on solar panels." },
      { note: "If you bought panels at the higher prices in June, they are unlikely to fall back quickly: global module prices have also risen this year." },
    ],
    sources: [
      { title: "Budget FY26: Govt agrees to bring down tax on solar panels to 10%", publisher: "Geo News", date: "June 2025", url: "https://www.geo.tv/latest/609786-budget-fy26-govt-agrees-to-bring-down-tax-on-solar-panels-to-10" },
      { title: "New budget could see higher solar taxes", publisher: "ProPakistani", date: "28 May 2026", url: "https://propakistani.pk/2026/05/28/new-budget-could-see-higher-solar-taxes-so-citizens-dont-leave-expensive-grid/" },
      { title: "Solar panel prices surge ahead of budget 2026-27", publisher: "ARY News", date: "9 Jun 2026", url: "https://arynews.tv/solar-panel-prices-surge-in-pakistan-ahead-of-budget-2026-27" },
      { title: "Budget 2026-27 brings solar tax stability", publisher: "Daily Times", date: "12 Jun 2026", url: "https://dailytimes.com.pk/?p=1506881" },
      { title: "No new tax on solar panels: Chairman FBR", publisher: "ProPakistani", date: "13 Jun 2026", url: "https://propakistani.pk/2026/06/13/no-new-tax-on-solar-panels-chairman-fbr/" },
    ],
  },
  {
    slug: "pakistan-solar-imports-second-phase",
    title: "Pakistan's solar imports pass 55 GW as the boom enters a second phase",
    category: "imports",
    date: "2026-12-18",
    summary: "Pakistan became one of the world's biggest panel importers in just a few years. Imports are now slowing while installations keep rising.",
    body: [
      { p: "Pakistan imported about 17 GW of solar panels in 2024, twice the year before, which made it the world's third-largest importer according to the government's own Climate Prosperity Plan. By the end of May 2026, cumulative panel imports had passed 55,700 MW, more than the entire grid-connected power capacity of the country a year earlier." },
      { p: "The pace has slowed. In the first ten months of fiscal 2026 the country imported about 7,600 MW, roughly half the 14,500 MW of the same period a year before. November and December 2025 were the weakest import months in years, and analysts estimate that around a third of the panels already imported had not yet been installed." },
      { h: "Installed capacity keeps climbing" },
      { list: [
        "The think tank Renewables First estimates that about 51 GW of solar was in use by March 2026, most of it on rooftops, farms and factories rather than in government solar parks.",
        "Only a small part of that is net-metered: official figures showed 6.8 GW of net-metered capacity in September 2025.",
        "Ember calculates that 27 GW of distributed solar was installed in two years and that it had avoided more than $12 billion of oil and gas imports by February 2026.",
      ] },
      { p: "In short, the market is moving from rushing to install panels to making better use of them, which is why batteries and hybrid inverters are now the fastest-growing part of the business." },
    ],
    sources: [
      { title: "Pakistan ranks as world's third-largest solar panel importer, Climate Prosperity Plan says", publisher: "Profit", date: "11 Jul 2026", url: "https://profit.pakistantoday.com.pk/2026/07/11/pakistan-ranks-as-worlds-third-largest-solar-panel-importer-climate-prosperity-plan-says" },
      { title: "Pakistan's solar revolution: phase-two in full swing", publisher: "Business Recorder", date: "9 Jul 2026", url: "https://www.brecorder.com/news/40429166" },
      { title: "Lithium batteries: solar's second act", publisher: "Business Recorder", date: "2026", url: "https://www.brecorder.com/news/amp/40422671" },
      { title: "Pakistan's operational PV capacity estimated at 51 GW", publisher: "pv magazine", date: "19 May 2026", url: "https://www.pv-magazine.com/2026/05/19/pakistans-operational-pv-capacity-estimated-a-51-gw/" },
      { title: "Pakistan's installed PV capacity estimated above 27 GW", publisher: "pv magazine", date: "20 Jan 2026", url: "https://www.pv-magazine.com/2026/01/20/pakistans-installed-pv-capacity-estimated-above-27-gw" },
      { title: "The solarisation of Pakistan's energy economy", publisher: "Ember", date: "25 Jun 2026", url: "https://ember-energy.org/latest-insights/the-solarisation-of-pakistans-energy-economy/" },
    ],
  },
  {
    slug: "lithium-battery-imports-surge",
    title: "Batteries are solar's second act in Pakistan",
    category: "imports",
    date: "2026-12-17",
    summary: "Lithium battery imports hit records in 2026 as net billing makes stored solar power worth more than exported power.",
    body: [
      { p: "Pakistan imported 4.6 GWh of lithium-ion battery storage in 2025, bringing the total since 2018 to 7.6 GWh, according to Renewables First. The pattern continued into 2026, with especially heavy imports in March and April; April 2026 was the biggest month for battery imports on record." },
      { p: "The reason is simple arithmetic. Under net billing a new solar user earns about Rs 8 to 11 for a unit sent to the grid but pays Rs 40 or more for a unit taken back at night. Storing the midday surplus in a battery and using it in the evening is worth several times more than exporting it." },
      { h: "What homeowners are buying" },
      { list: [
        "Wall-mounted or stackable LiFePO4 packs of 5 kWh to 16 kWh, paired with a hybrid inverter.",
        "All-in-one units that combine the inverter, battery and controller in one cabinet.",
        "Battery packs sized to cover load-shedding hours for fans, lights, the fridge and the internet, with the air conditioner left on solar during the day.",
      ] },
      { note: "In our calculator, tick 'keep running during load shedding' for the appliances you need on battery. The battery is sized for those, not the whole house." },
    ],
    sources: [
      { title: "Pakistan imports 4.6 GWh of BESS in 2025", publisher: "pv magazine / ESS News", date: "15 Jul 2026", url: "https://www.pv-magazine.com/2026/07/15/pakistan-imports-4-6-gwh-of-bess-in-2025/" },
      { title: "Lithium batteries: solar's second act", publisher: "Business Recorder", date: "2026", url: "https://www.brecorder.com/news/amp/40422671" },
    ],
  },
  {
    slug: "solar-pakistan-2026-new-inverters",
    title: "New inverters and batteries shown at Solar Pakistan 2026",
    category: "inverters",
    date: "2026-12-16",
    summary: "AI-managed hybrid inverters, all-in-one storage and bigger commercial systems led the Lahore and Karachi solar expos.",
    body: [
      { p: "Solar Pakistan 2026 ran at the Expo Centre Lahore from 17 to 19 April, and a second edition was held at the Expo Centre Karachi from 9 to 11 October. Storage and smarter hybrid inverters were the main theme at both." },
      { h: "Highlights" },
      { list: [
        "itel Energy: the Sparta Series hybrid inverter with its 'SmartGo AI' energy management, presented as the first AI-integrated inverter in Pakistan, and a second-generation home battery range at the Karachi show.",
        "Growatt: the WIT 50K-XHU hybrid inverter for businesses, alongside its SPH, SPF, SPE and SPM home ranges.",
        "Hoymiles: the HiOne, an all-in-one unit with inverter, battery and energy management in one slim cabinet.",
        "GoodWe: new storage systems for factories and commercial buildings.",
        "KSTAR: the BlueWave 350 kW string inverter for large plants.",
        "Royal Solar: hybrid inverters and wall-mounted lithium batteries for homes.",
        "Midea Hiconics: N-type panels and IP66-rated equipment for dusty, hot conditions.",
      ] },
      { p: "Huawei launched its home hybrid system in Pakistan a year earlier: SUN2000 hybrid inverters with LUNA2000 lithium packs in 7, 14 and 21 kWh sizes." },
      { note: "Want a quote with a specific brand or model? Mention it when you book your site survey." },
    ],
    sources: [
      { title: "itel Energy unveils AI-integrated inverters at Lahore Solar Expo 2026", publisher: "TechJuice", date: "Apr 2026", url: "https://www.techjuice.pk/itel-energy-unveils-ai-integrated-inverters-scalable-768kwh-storage-at-lahore-solar-expo-2026/" },
      { title: "itel Energy unveils Gen-2 batteries at Solar Pakistan Expo", publisher: "pv magazine", date: "14 Oct 2026", url: "https://www.pv-magazine.com/press-releases/itel-energy-unveils-gen-2-batteries-targets-ci-energy-storage-growth-at-solar-pakistan-expo/" },
      { title: "Growatt strengthens its presence at Lahore Expo 2026", publisher: "Energy Update", date: "28 Apr 2026", url: "https://www.energyupdate.com.pk/2026/04/28/growatt-strengthens-its-presence-at-lahore-expo-2026-with-advanced-energy-innovations/" },
      { title: "Hoymiles HiOne makes its debut at Solar Pakistan 2026", publisher: "Hoymiles", date: "17 Apr 2026", url: "https://www.hoymiles.com/company-event/hione-debut-solar-pakistan-2026-residential-ess.html" },
      { title: "GoodWe launches new C&I PV and storage solutions in Pakistan", publisher: "GoodWe", date: "22 Apr 2026", url: "https://en.goodwe.com/witnessed-by-thousands!-goodwe-launches-new-generation-ci-pv--energy-storage-solutions-in-pakistan" },
      { title: "KSTAR highlights flexible solar and storage solutions at Solar Pakistan", publisher: "PV Tech", date: "20 Apr 2026", url: "https://www.pv-tech.org/industry-updates/kstar-highlights-flexible-solar-and-storage-solutions-at-solar-pakistan/" },
      { title: "Royal Solar launches hybrid inverters and wall-mounted lithium batteries", publisher: "Daily Times", date: "20 Apr 2026", url: "https://dailytimes.com.pk/1479999/royal-solar-launches-hybrid-inverters-and-wall-mounted-lithium-batteries/" },
      { title: "Midea Hiconics teams up with MIA Group", publisher: "Zawya", date: "24 Apr 2026", url: "https://www.zawya.com/en/economy/global/midea-hiconics-teams-up-with-mia-group-to-bring-new-solar-tech-to-pakistan-jyq5zozx" },
      { title: "Huawei launches residential hybrid energy system in Pakistan", publisher: "Profit", date: "2025", url: "https://profit.pakistantoday.com.pk/?p=203093" },
    ],
  },
  {
    slug: "punjab-free-solar-panel-scheme",
    title: "Punjab's free solar scheme: phase II approved",
    category: "government",
    date: "2026-12-15",
    summary: "The CM Punjab scheme gives free systems to low-use households. More than 800,000 families applied for about 94,000 systems.",
    body: [
      { p: "The Chief Minister Punjab Free Solar Panel Scheme gives complete solar systems at no cost to households that use up to 200 units a month. Systems are allotted by ballot; the first phase, launched in March 2025, covered 94,483 homes." },
      { p: "In April 2026 the province extended the scheme by six months to December 2026 and added funds, for a total of more than 94,000 systems costing about Rs 10 billion. More than 800,000 applications had been received by then. In November 2026 the chief minister approved phase II, along with a pilot to install 5,000 solar systems in Cholistan." },
      { h: "Public buildings too" },
      { list: [
        "Government colleges: a Rs 2.94 billion project to add 18,825 kW of solar in three phases by 2028.",
        "Higher secondary schools and tehsil (THQ) hospitals are being solarised under the provincial development budget.",
      ] },
      { note: "If your home uses more than 200 units a month you won't qualify. Use our calculator to see what a system for your actual usage would cost." },
    ],
    sources: [
      { title: "Free solar panel scheme formally launched in Punjab", publisher: "Dawn", date: "4 Mar 2025", url: "https://www.dawn.com/news/1895664" },
      { title: "Free solar panel scheme to be extended", publisher: "APP", date: "13 Apr 2026", url: "https://www.app.com.pk/?p=1192960" },
      { title: "Punjab CM free solar panel scheme 2026 phase 2 approved", publisher: "Pakistan Observer", date: "Nov 2026", url: "https://pakobserver.net/?p=788525" },
      { title: "Punjab to solarize hundreds of govt colleges", publisher: "ProPakistani", date: "13 Oct 2025", url: "https://propakistani.pk/2025/10/13/punjab-to-solarize-hundreds-of-govt-colleges/" },
      { title: "Punjab ADP energy schemes", publisher: "Planning & Development Board Punjab", date: "2025-26", url: "https://pnd.punjab.gov.pk/system/files/Energy_2.pdf" },
    ],
  },
  {
    slug: "balochistan-solar-tube-wells",
    title: "Balochistan moves 27,000 farm tube wells to solar",
    category: "government",
    date: "2026-12-14",
    summary: "A Rs 55 billion federal-provincial project took subsidised farm tube wells off the grid and put them on solar.",
    body: [
      { p: "Balochistan's agricultural tube wells ran on heavily subsidised grid electricity, costing the government billions every year. In July 2024 the prime minister announced a project to solarise about 28,000 of them, with the federal government paying 70% and the province 30%, for a total of about Rs 55 billion." },
      { p: "Farmers who disconnected from the grid received money to install solar pumps, and the distribution company removed the old connections, poles and transformers. Progress was slow at first because of delayed funds and security problems, but by the end of 2025 more than 27,000 tube wells had been shifted to solar, according to provincial figures." },
      { p: "The project has not been trouble-free. Later reporting described farmers struggling with costs and with changes to their grid supply during the transition." },
    ],
    sources: [
      { title: "Pakistan announces $197 million project to solarize 27,000 tubewells", publisher: "Arab News", date: "8 Jul 2024", url: "https://www.arabnews.pk/node/2545491/pakistan" },
      { title: "Govt approves Rs14bn for solar-powered tubewells in Balochistan", publisher: "Profit", date: "Mar 2025", url: "https://profit.pakistantoday.com.pk/?p=190026" },
      { title: "Balochistan shifts more than 27,000 agricultural tubewells to solar", publisher: "Dunya News", date: "2025", url: "https://dunyanews.tv/en/Pakistan/925429-balochistan-shifts-more-than-27000-agricultural-tubewells-to-solar-sy" },
      { title: "The high cost of Balochistan's solar transition", publisher: "The Express Tribune", date: "27 Sep 2026", url: "https://tribune.com.pk/story/2631555/the-high-cost-of-balochistans-solar-transition" },
    ],
  },
  {
    slug: "kp-solar-homes-and-mosques",
    title: "Khyber Pakhtunkhwa: solar for 130,000 homes and 7,000 mosques",
    category: "government",
    date: "2026-12-13",
    summary: "KP is solarising low-income homes, mosques and public buildings. The mosque programme is moving fast; the homes scheme has been slower.",
    body: [
      { p: "KP's Solarisation of Houses project aims to give free or subsidised solar systems to 130,000 low-income households, including 30,000 in the merged districts. In the merged districts each home gets a 2 kW kit with an inverter, either free or on easy instalments financed through the Bank of Khyber." },
      { p: "Delivery has been slow. In March 2026, nearly two years after federal funds of about Rs 13.3 billion were approved for the merged-districts scheme, households were still waiting, and the chief minister ordered distribution to start without further delay." },
      { h: "Mosques and public buildings" },
      { list: [
        "7,000 mosques are being moved to solar: 5,000 in the settled districts (a Rs 5.86 billion project, 2,400 finished by February 2026) and 2,000 in the merged districts (600 finished).",
        "About 13,000 public buildings have been identified for solar, at an estimated Rs 15 billion.",
      ] },
    ],
    sources: [
      { title: "KP launches 'Solarisation of Houses'", publisher: "Dawn", date: "2025", url: "https://www.dawn.com/news/1896250" },
      { title: "Over 1 lac families to get 2-kW solar systems", publisher: "ARY News", date: "12 Jan 2026", url: "https://arynews.tv/kp-launch-home-solarization-scheme-merged-districts" },
      { title: "Rs13.3 billion solar project for KP merged districts delayed", publisher: "Profit", date: "9 Mar 2026", url: "https://profit.pakistantoday.com.pk/2026/03/09/rs13-3-billion-solar-project-for-kp-merged-districts-delayed-as-130000-households-await-systems" },
      { title: "K-P pushes rollout of home solar scheme", publisher: "The Express Tribune", date: "7 Mar 2026", url: "https://tribune.com.pk/story/2596199/k-p-pushes-rollout-of-home-solar-scheme" },
      { title: "KP shifts 7,000 mosques on solar energy", publisher: "Business Recorder", date: "13 Feb 2026", url: "https://www.brecorder.com/news/amp/40406991" },
    ],
  },
  {
    slug: "keenjhar-floating-solar-and-unique-projects",
    title: "Floating on Keenjhar Lake: Pakistan's most unusual solar projects",
    category: "projects",
    date: "2026-12-12",
    summary: "A 500 MW floating plant for Karachi, solar over canals, and factories that now make their own power.",
    body: [
      { h: "500 MW on Keenjhar Lake" },
      { p: "In May 2026 the government announced plans for a 500 MW floating solar plant on Keenjhar Lake in Sindh, the main source of Karachi's water. The $243.6 million project would produce about 862 GWh a year and sell it to K-Electric under a long-term agreement, at a projected tariff of about 3.98 US cents a unit. Floating panels also shade the water and cut evaporation, which matters in a water-short province. Sindh's energy department and GO Energy had signed the first agreement for the project in 2024, describing it as one of the largest floating plants in the world." },
      { h: "The one that didn't happen" },
      { p: "A World Bank-backed 300 MW floating plant on the Tarbela and Ghazi-Barotha reservoirs was paused in December 2024 when the Power Division left it out of its expansion plan, even though studies found it far cheaper than many thermal plants." },
      { h: "Solar over canals" },
      { p: "Punjab has studied putting panels over its canal network, which would save land and reduce evaporation at the same time; consultants were invited to identify suitable canal stretches." },
      { h: "Factories powering themselves" },
      { p: "Industry now holds a large share of Pakistan's solar. Textile companies such as Kohinoor Mills have added several megawatts on their own roofs, and Bannu Woollen Mills added 1 MW to run its plant." },
    ],
    sources: [
      { title: "Govt plans 500-megawatt floating solar project at Keenjhar Lake", publisher: "Profit", date: "7 May 2026", url: "https://profit.pakistantoday.com.pk/2026/05/07/govt-plans-500-megawatt-floating-solar-project-at-keenjhar-lake" },
      { title: "Govt plans 500MW floating solar project", publisher: "ProPakistani", date: "7 May 2026", url: "https://propakistani.pk/2026/05/07/govt-plans-500mw-floating-solar-project/" },
      { title: "Sindh energy dept signs MoU for 500MW floating solar project", publisher: "The News", date: "2024", url: "https://thenews.com.pk/print/1200229-sindh-energy-dept-signs-mou-for-500mw-floating-solar-project-at-keenjhar-lake" },
      { title: "Govt drops $300m floating solar project", publisher: "The Express Tribune", date: "22 Dec 2024", url: "https://tribune.com.pk/story/2517513/entertainment" },
      { title: "Pakistan wants to build solar plants on canals", publisher: "pv magazine", date: "20 Sep 2021", url: "https://www.pv-magazine.com/2021/09/20/pakistan-wants-to-build-solar-plants-on-canals" },
      { title: "KML boosts solar capacity to 7.2MW", publisher: "Business Recorder", date: "2026", url: "https://www.brecorder.com/news/40396722" },
    ],
  },
  {
    slug: "on-grid-hybrid-or-off-grid-2026",
    title: "On-grid, hybrid or off-grid: which system suits your home in 2026?",
    category: "guides",
    date: "2026-12-11",
    summary: "Net billing and load shedding change the answer. A plain guide to the three types of system.",
    body: [
      { h: "On-grid (net billing)" },
      { p: "Panels and an on-grid inverter, connected to the grid through a bidirectional meter. It is the cheapest system per kilowatt, but it switches off during load shedding for safety, and surplus units now sell for far less than grid power. Best for homes with little load shedding that use most of their power in daylight." },
      { h: "Hybrid" },
      { p: "Panels, a hybrid inverter and a battery, still connected to the grid. During the day the sun runs the house and charges the battery; in the evening and during outages the battery takes over, and the grid fills any gap. This is the most popular choice in Pakistan because it handles load shedding and makes the most of every unit under net billing." },
      { h: "Off-grid" },
      { p: "Panels, an off-grid inverter and a larger battery, with no grid connection at all. It needs no approval from the electricity company, but the system has to be big enough for cloudy days, so it costs the most. Best for farms, remote houses and places without a reliable connection." },
      { table: { head: ["", "On-grid", "Hybrid", "Off-grid"], rows: [["Works during load shedding", "No", "Yes", "Yes"], ["Battery", "No", "Yes", "Yes, larger"], ["Sells surplus to the grid", "Yes", "Yes", "No"], ["Approval from your DISCO", "Yes", "Yes", "No"], ["Relative cost", "Lowest", "Medium", "Highest"]] } },
    ],
    sources: [],
  },
  {
    slug: "how-we-size-your-solar-system",
    title: "How our calculator sizes your solar system",
    category: "guides",
    date: "2026-12-10",
    summary: "The simple sums behind the kilowatts, the panel count, the inverter and the battery in every design.",
    body: [
      { list: [
        "Daily energy: for each appliance, its watts times how many you have times the hours it runs each day. Added up, that gives the units (kWh) your home uses per day.",
        "Panels: daily energy divided by your city's average peak sun hours (about 4.7 in Islamabad to 5.8 in Quetta), then divided by 0.8 to allow for heat, dust, wiring and inverter losses. Rounded up to whole panels.",
        "Inverter: big enough for everything that can run at once, with 25% headroom, and for the start-up surge of motors and non-inverter ACs. For hybrid and on-grid systems it is also matched to the panel size.",
        "Battery (hybrid and off-grid): the appliances you choose to keep running during load shedding, times the backup hours, divided by 0.9 because lithium batteries shouldn't be emptied completely.",
        "Savings: units you use yourself are worth your grid price per unit; units exported are worth the net billing rate.",
      ] },
      { note: "A calculator is a starting point. Shade, roof direction and your actual wiring can change the design, which is why every quote ends with a free site survey." },
    ],
    sources: [],
  },
];

export function postBySlug(slug: string) { return POSTS.find((p) => p.slug === slug); }
