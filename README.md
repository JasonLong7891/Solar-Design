# Sanwar: repair company site for Multan

A website, office and technician app for a home and business repair company: electrical work, water and plumbing, and new kitchens and bathrooms, within 60 km of Multan. Everything customers and technicians see is in English and Urdu. Prices are in rupees. "Sanwar" (سنوار) is a working name; change it in one file.

**For customers**

- **Book a repair** (`/book`): pick several small jobs for one visit, a day and a two-hour window. The booking opens in WhatsApp, already written, and the customer presses send. Small repairs take no advance.
- **Prices** (`/prices`): the labour price of 28 jobs. Parts are charged at the shop's price with the receipt.
- **Kitchens and bathrooms** (`/renovate`): an instant estimate by room, size and finish, then a free measuring visit.
- **Quote** (`/quote/...`): the itemised price, extras the customer can tick, and four payment stages: **30% advance**, 30% when pipes and wiring are in, 25% when tiles and fittings are in, 15% when the customer signs. They accept it by typing their name, and can print it or save it as a PDF.
- **Business** (`/business`): three monthly maintenance plans and a free survey.
- **My booking** (`/track`, `/job/...`): the technician's name and ID, when they are on the way, extra work waiting for a yes or no, the bill, payment, test readings and guarantee.

**For the office** (`/admin`): the day's schedule by technician, jobs, quotes, payments to check, prices, van stock, team and settings. Each WhatsApp message (confirmation, reminder, quote, stage payment, bill) opens already written in the customer's language.

**For technicians** (`/tech`): their jobs for the day on their phone. Each job has the address on a map, safety steps, extra parts for the customer to approve, electrical test readings, the customer's signature, and cash received.

## Run it with Docker

You need Docker (Docker Desktop on Windows or Mac).

```bash
./setup-env.sh            # Windows: .\setup-env.ps1   (creates .env and prints your office password)
docker compose up -d --build
```

| Page | Address |
|---|---|
| Site | http://localhost:3003 |
| Office | http://localhost:3003/admin |
| Technicians | http://localhost:3003/tech |

The first build takes a few minutes. It uses port 3003, so it can run next to the store and the solar site.

- Quick public link to test on your phone: `docker compose --profile quick up -d`, then `docker compose logs tunnel` and look for the `trycloudflare.com` address.
- Stop: `docker compose down` (your data is kept).
- Update after pulling new code: `git pull` then `docker compose up -d --build`.

## First setup

In the office, open **Team & settings** and fill in:

1. **WhatsApp number and phone.** Until these are set, the WhatsApp and call buttons are hidden.
2. **JazzCash, Easypaisa and bank account.** Each one stays hidden until you add its number. Cash always works.
3. **Your team**, each with a PIN. How many visits can be booked for the same time follows the number of technicians.
4. **Guarantee months**, and your electrical contractor licence and NTN when you have them.

Then check every price under **Prices**.

## How payments work

JazzCash, Easypaisa and bank payments are checked by a person. The site shows your account, the customer sends the money and types the transaction ID, and the office marks it **Received** after finding it in the app. Nothing counts as paid before that. Automatic checking needs a merchant account with JazzCash or Easypaisa.

## Change things

| What | Where |
|---|---|
| Business name, city, radius and areas | `lib/site.ts` |
| Phone, WhatsApp, payment accounts, team, guarantee, licence | Office → **Team & settings** |
| Repair prices and plan prices | Office → **Prices** |
| List of jobs, and which need test readings | `lib/services.ts` |
| Kitchen and bathroom estimates, and what each finish includes | `lib/renovate.ts` |
| The 30/30/25/15 stages | One quote: in the quote itself. For all: `STAGES` and `ADVANCE_PCT` in `lib/renovate.ts` |
| Visit times and closed days | `lib/time.ts` |
| Urdu wording | Next to the English, as `t("English", "اردو")` |
| WhatsApp messages | `lib/messages.ts` |
| Colours and fonts | `app/globals.css` |
| Office password | `ADMIN_PASSWORD` in `.env`, then `docker compose up -d` |

After a code change, rebuild with `docker compose up -d --build`.

## Where the prices come from

- **Repairs:** what [Mahir Company](https://mahircompany.com/electrician-services-rashidabad-multan) lists for Multan and Pakistan, checked on 31 December 2026.
- **Estimates to replace with your own:** a new AC, geyser or oven point, new earthing, the full wiring check, geyser fitting, and all the yearly and monthly plans.
- **Kitchens and bathrooms:** based on [Glorious Builders' 2026 rates for Lahore](https://gloriousbuilders.com/renovation-cost-calculator-lahore/). Check them against Multan suppliers. The customer's fixed price always comes from your own quote.

## Development

```bash
npm install
cp .env.example .env      # needs a local PostgreSQL with a "sanwar" database and user
npm run db:push           # create the tables
npm run dev               # http://localhost:3003
npm test                  # prices, stages, visit times and message tests
```

Built with Next.js, React, Tailwind CSS, Drizzle ORM and PostgreSQL.
