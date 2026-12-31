import { defineConfig } from "drizzle-kit";
import { readFileSync } from "node:fs";

// Use DATABASE_URL from the environment, or build it from .env for local development
if (!process.env.DATABASE_URL) {
  try {
    const env = Object.fromEntries(readFileSync(".env", "utf8").split("\n").map((l) => l.match(/^([A-Z_]+)=(.*)$/)).filter(Boolean).map((m) => [m![1], m![2]]));
    process.env.DATABASE_URL = env.DATABASE_URL ?? `postgres://sanwar:${env.POSTGRES_PASSWORD}@localhost:5432/sanwar`;
  } catch {}
}

export default defineConfig({ schema: "./lib/schema.ts", dialect: "postgresql", dbCredentials: { url: process.env.DATABASE_URL! } });
