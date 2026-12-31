import { boolean, date, index, integer, jsonb, pgTable, serial, text, timestamp, varchar } from "drizzle-orm/pg-core";
import type { Item } from "./services";

/** Extra work or parts found on site. The customer approves each one before it is done. */
export interface Extra { id: string; name: string; price: number; status: "asked" | "yes" | "no" }
export interface Tests { insulation?: number; earth?: number; trip?: number; note?: string }
export interface QuoteLine { name: string; qty: number; price: number }

/** Every booking: small repairs, kitchen or bathroom visits, and business surveys. */
export const jobs = pgTable("jobs", {
  id: serial("id").primaryKey(),
  token: varchar("token", { length: 32 }).notNull().unique(), // the customer's private link: /job/<token>
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  kind: text("kind").notNull().default("repair"), // repair, renovation, business
  status: text("status").notNull().default("new"), // see STATUSES in lib/data.ts
  name: text("name").notNull(),
  phone: varchar("phone", { length: 20 }).notNull(), // 923001234567
  lang: varchar("lang", { length: 2 }).notNull().default("en"),
  area: text("area").notNull().default(""),
  address: text("address").notNull().default(""),
  items: jsonb("items").$type<Item[]>().notNull().default([]),
  note: text("note").notNull().default(""),
  date: date("date"),
  slot: integer("slot"),
  techId: integer("tech_id"),
  eta: integer("eta"), // minutes away, when the technician set off
  etaAt: timestamp("eta_at", { withTimezone: true }),
  extras: jsonb("extras").$type<Extra[]>().notNull().default([]),
  checks: jsonb("checks").$type<string[]>().notNull().default([]), // safety steps the technician ticked
  tests: jsonb("tests").$type<Tests>().notNull().default({}),
  signName: text("sign_name").notNull().default(""),
  signPath: text("sign_path").notNull().default(""), // the signature, as an SVG path
  doneOn: date("done_on"),
  rating: integer("rating"),
  review: text("review").notNull().default(""),
  reviewShown: boolean("review_shown").notNull().default(false), // the office chooses which reviews appear on the site
  details: jsonb("details").$type<Record<string, unknown>>().notNull().default({}), // renovation or business answers
  officeNotes: text("office_notes").notNull().default(""),
}, (t) => [index("jobs_date_idx").on(t.date), index("jobs_status_idx").on(t.status)]);

/** The team. Technicians sign in at /tech with their PIN. */
export const staff = pgTable("staff", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  role: text("role").notNull().default("technician"), // technician or engineer
  phone: varchar("phone", { length: 20 }).notNull().default(""),
  idNo: text("id_no").notNull().default(""), // the number on their company ID card
  pin: text("pin").notNull().default(""), // scrypt hash, never the PIN itself
  active: boolean("active").notNull().default(true),
});

/** Itemised quotes for kitchens, bathrooms and business work. Accepted ones are projects with stage payments. */
export const quotes = pgTable("quotes", {
  id: serial("id").primaryKey(),
  token: varchar("token", { length: 32 }).notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  jobId: integer("job_id"),
  status: text("status").notNull().default("sent"), // sent, accepted, declined, finished
  name: text("name").notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  lang: varchar("lang", { length: 2 }).notNull().default("en"),
  address: text("address").notNull().default(""),
  title: text("title").notNull(),
  lines: jsonb("lines").$type<QuoteLine[]>().notNull().default([]),
  options: jsonb("options").$type<{ name: string; price: number }[]>().notNull().default([]),
  picked: jsonb("picked").$type<number[]>().notNull().default([]), // which options the customer added
  taxPct: integer("tax_pct").notNull().default(0),
  stagePct: jsonb("stage_pct").$type<number[]>().notNull().default([30, 30, 25, 15]),
  stagesDone: integer("stages_done").notNull().default(1), // how many stages can be paid now; the advance is always the first
  startOn: date("start_on"),
  days: integer("days").notNull().default(7),
  techId: integer("tech_id"),
  validUntil: date("valid_until").notNull(),
  excluded: text("excluded").notNull().default(""),
  signName: text("sign_name").notNull().default(""),
  signedAt: timestamp("signed_at", { withTimezone: true }),
}, (t) => [index("quotes_status_idx").on(t.status)]);

/** Money in. Customers report JazzCash, Easypaisa and bank payments; the office checks and confirms each one. */
export const payments = pgTable("payments", {
  id: serial("id").primaryKey(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  jobId: integer("job_id"),
  quoteId: integer("quote_id"),
  stage: integer("stage"), // which stage of a quote
  method: text("method").notNull(), // cash, jazzcash, easypaisa, bank
  amount: integer("amount").notNull(),
  txn: text("txn").notNull().default(""),
  status: text("status").notNull().default("claimed"), // claimed, received, rejected
  by: text("by").notNull().default(""), // who recorded it
}, (t) => [index("payments_job_idx").on(t.jobId), index("payments_quote_idx").on(t.quoteId)]);

export const stock = pgTable("stock", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  unit: text("unit").notNull().default(""),
  qty: integer("qty").notNull().default(0),
  min: integer("min").notNull().default(0),
});

/** Prices, phone numbers and payment accounts, saved from the office. */
export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});
