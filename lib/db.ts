import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const url = process.env.DATABASE_URL ?? `postgres://solar:${process.env.POSTGRES_PASSWORD ?? ""}@localhost:5432/solar`;
const g = globalThis as unknown as { __solarSql?: ReturnType<typeof postgres> };
const client = g.__solarSql ?? postgres(url, { max: 5, idle_timeout: 30 });
if (process.env.NODE_ENV !== "production") g.__solarSql = client;
export const db = drizzle(client, { schema });
