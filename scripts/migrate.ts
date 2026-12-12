import "./env";
import { getDb } from "../lib/db/connect";

async function main() {
  const db = await getDb();
  const url = process.env.DATABASE_URL?.trim();
  if (url && /^postgres/.test(url)) {
    const { migrate } = await import("drizzle-orm/node-postgres/migrator");
    await migrate(db as never, { migrationsFolder: "./drizzle" });
  } else {
    const { migrate } = await import("drizzle-orm/pglite/migrator");
    await migrate(db as never, { migrationsFolder: "./drizzle" });
  }
  console.log("Đã chạy migration.");
  process.exit(0);
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
