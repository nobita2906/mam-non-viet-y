import "./env";
import { getDb } from "../lib/db/connect";
import { seedBase } from "../lib/db/seed";
import { campuses, classGroups } from "../lib/db/schema";
import { count } from "drizzle-orm";

async function main() {
  const db = await getDb();
  await seedBase(db);
  const [c] = await db.select({ n: count() }).from(campuses);
  const [l] = await db.select({ n: count() }).from(classGroups);
  console.log(`Seed xong: ${c?.n} cơ sở, ${l?.n} lớp.`);
  process.exit(0);
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
