import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const url = process.env.DATABASE_URL ?? `postgres://sanwar:${process.env.POSTGRES_PASSWORD ?? ""}@localhost:5432/sanwar`;
const g = globalThis as unknown as { __sanwarSql?: ReturnType<typeof postgres> };
const client = g.__sanwarSql ?? postgres(url, { max: 5, idle_timeout: 30 });
if (process.env.NODE_ENV !== "production") g.__sanwarSql = client;
export const db = drizzle(client, { schema });
