# Solar design site

A website for home solar in Pakistan. Customers add their appliances and get a system designed for them: size in kW, panels, inverter, battery, roof space, monthly generation, savings and a full installed price. They can then book a free site survey, and you manage those requests in a small admin.

- **Design my system** (`/design`): pick appliances (fans, lights, fridge, inverter or regular AC, water motor, iron and more), how many, and day and night hours, or enter the units from an electricity bill. Choose the city, on-grid, hybrid or off-grid, and hours of backup for load shedding. The design updates as you type.
  - **Your system picture**: a drawing of the house with every panel, the inverter, the battery, the net meter and the customer's own appliances. It redraws as appliances, system type or roof change. A second view shows how it is wired, step by step.
  - **Roof and location check**: the customer pins their home (GPS, a Google Maps link or coordinates) and describes the roof. The site says whether the system fits, whether it needs a raised structure, and what to sort out first: shade, roof space, an old roof, flooding, sea air, smog or dust, single-phase meters and the sanctioned load limit.
  - **Monthly payments**: systems of 10 kW or more can pay a down payment and then 12 monthly payments at the interest rate set on the Prices page.
- **Quote** (`/quote`): a full price list with panels, inverter, lithium battery, mounting structure, cables and protection, installation, transport and net billing paperwork, plus monthly savings and payback. It can be printed or saved as a PDF, and the link can be shared.
- **Free site survey** (`/survey`): saves the customer's details along with the exact design they made, the roof check result and whether they want monthly payments.
- **Industrial** (`/industrial`): plants from 25 kW to 1 MW for factories, warehouses, schools, hospitals and farms, with typical sizes, prices and a site assessment form.
- **News & guides** (`/blog`): net billing, NEPRA rules, the solar tax, imports, government schemes, unique projects, new inverters and prices. Each article is a summary with links to its sources.
- **Admin** (`/admin`): survey requests with status and notes, and the **Prices** page where you set the market rates every quote uses: panels, inverters, batteries, structures (flat, raised, tin, sloped, ground), the industrial rate per kW, and the monthly plan's interest rate, down payment and minimum size. Industrial requests are marked Industrial.

## Run it with Docker

You need Docker (Docker Desktop on Windows or Mac).

```bash
./setup-env.sh            # Windows: .\setup-env.ps1   (creates .env and prints your admin password)
docker compose up -d --build
```

Open http://localhost:3002 for the site and http://localhost:3002/admin for the admin. The first build takes a few minutes.

- Quick public link to test on your phone: `docker compose --profile quick up -d`, then `docker compose logs tunnel` and look for the `trycloudflare.com` address.
- Stop: `docker compose down` (your data is kept).
- Update after pulling new code: `git pull` then `docker compose up -d --build`.

## Change things

| What | Where |
|---|---|
| Business name, phone number, service areas, example city | `lib/site.ts` |
| Market prices used in quotes | Admin → **Prices** (no code change needed) |
| Blog posts | `content/posts.ts`: copy a post, give it a new `slug`, put it at the top |
| Appliance list and typical watts, cities and sun hours | `lib/solar.ts` |
| Colours and fonts | `app/globals.css` |
| Admin password | `ADMIN_PASSWORD` in `.env`, then `docker compose up -d` |

After a code change, rebuild with `docker compose up -d --build`.

## How the design is calculated

- Daily energy = watts x how many x hours a day, for every appliance.
- Panels (kW) = daily energy / (the city's peak sun hours x 0.8 for heat, dust and wiring losses), rounded up to whole panels. There is no minimum size: a small home gets a small system.
- Inverter = enough for everything that can run at once plus 25%, and the start-up surge of motors and non-inverter ACs; matched to the panel size for on-grid and hybrid. Above 30 kW, identical inverters work together (for example 2 x 20 kW).
- Battery = each appliance ticked for backup x the backup hours, or x its own daily hours if shorter, / 0.86 for losses (hybrid); night use (off-grid). It's rounded up to whole battery units (5 kWh by default), and the savings count the battery actually installed.
- The calculator, the saved link and the quote use the same limits (20,000 W and 100 of each appliance, 11 day and 13 night hours, grid price up to Rs 200), so they always show the same numbers.
- Savings = units used at home x your grid price + units exported x the net billing rate.
- Monthly plan = down payment (30% by default), then the rest plus a one-year charge at the set interest rate (12%, the State Bank policy rate in December 2026), split into 12 payments.
- Roof space = panels x about 32 sq ft. Usable roof is about 80% of a flat roof, 45% of a sloped one and 70% of a tin shed; a raised structure frees more.

## Development

```bash
npm install
cp .env.example .env      # set POSTGRES_PASSWORD etc.; needs a local PostgreSQL with a "solar" database and user
npm run db:push           # create the tables
npm run dev               # http://localhost:3002
npm test                  # sizing and pricing tests
```

Built with Next.js, React, Tailwind CSS, Drizzle ORM and PostgreSQL.
