/**
 * Kết nối DB dùng chung cho Next.js, script và test.
 * - DATABASE_URL trống: PGlite lưu file ở ./.data/pglite (chỉ máy dev, một tiến trình một lúc).
 * - DATABASE_URL = postgres://...: node-postgres (Neon hoặc Postgres thật).
 * Test gọi setDb() để thay bằng PGlite trong bộ nhớ.
 */
import * as schema from "./schema";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

const g = globalThis as unknown as { __mnvyDb?: Promise<Db> };

async function create(): Promise<Db> {
  const url = process.env.DATABASE_URL?.trim();
  if (url && /^postgres(ql)?:\/\//.test(url)) {
    const { drizzle } = await import("drizzle-orm/node-postgres");
    const { Pool } = await import("pg");
    const pool = new Pool({ connectionString: url, max: 5 });
    return drizzle(pool, { schema }) as unknown as Db;
  }
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_PGLITE_IN_PROD !== "1") {
    throw new Error("Thiếu DATABASE_URL khi chạy production.");
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const dir = process.env.PGLITE_DIR || "./.data/pglite";
  const { mkdirSync } = await import("node:fs");
  mkdirSync(dir, { recursive: true });
  const client = new PGlite(dir);
  return drizzle(client, { schema }) as unknown as Db;
}

export function getDb(): Promise<Db> {
  if (!g.__mnvyDb) g.__mnvyDb = create();
  return g.__mnvyDb;
}

export function setDb(db: Db) {
  g.__mnvyDb = Promise.resolve(db);
}
