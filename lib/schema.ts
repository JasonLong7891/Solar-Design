import { date, index, integer, jsonb, pgTable, serial, text, timestamp, varchar } from "drizzle-orm/pg-core";

/** Site-survey and installation requests, with the design and quote the customer saw. */
export const solarRequests = pgTable("solar_requests", {
  id: serial("id").primaryKey(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  name: text("name").notNull(),
  phone: varchar("phone", { length: 32 }).notNull(),
  email: text("email"),
  city: text("city").notNull(),
  address: text("address").notNull().default(""),
  roofType: text("roof_type").notNull().default(""),
  preferredDate: date("preferred_date"),
  message: text("message").notNull().default(""),
  systemType: text("system_type").notNull().default(""),
  systemKw: text("system_kw").notNull().default(""),
  batteryKwh: text("battery_kwh").notNull().default(""),
  estimate: integer("estimate").notNull().default(0),
  design: text("design").notNull().default(""), // the encoded design, so the admin can reopen the exact quote
  status: text("status").notNull().default("new"),
  kind: text("kind").notNull().default("home"), // home or industrial
  details: jsonb("details").$type<Record<string, unknown>>().notNull().default({}), // site, monthly plan, company details
  notes: text("notes").notNull().default(""),
}, (t) => [index("solar_requests_created_idx").on(t.createdAt)]);

/** Small settings saved from the admin, such as the market prices used in quotes. */
export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});
