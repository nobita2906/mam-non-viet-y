import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as schema from "@/lib/db/schema";
import { setDb, type Db } from "@/lib/db/connect";
import { seedBase } from "@/lib/db/seed";

/** DB Postgres trong bộ nhớ, chạy đúng migration thật rồi seed. */
export async function freshDb(): Promise<Db> {
  const client = new PGlite();
  const db = drizzle(client, { schema }) as unknown as Db;
  await migrate(db as never, { migrationsFolder: "./drizzle" });
  await seedBase(db);
  setDb(db);
  return db;
}
