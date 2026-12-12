import { and, count, eq, gte, lt } from "drizzle-orm";
import { rateLimitEvents } from "./db/schema";
import type { Db } from "./db/connect";

/**
 * Giới hạn tần suất đếm trong DB (serverless không giữ RAM).
 * Ghi nhận lần gọi này rồi trả về có vượt hạn mức hay không.
 */
export async function hitRateLimit(
  db: Db,
  key: string,
  limit: number,
  windowMs: number,
  now = new Date(),
): Promise<{ limited: boolean; count: number }> {
  const since = new Date(now.getTime() - windowMs);
  const [row] = await db
    .select({ n: count() })
    .from(rateLimitEvents)
    .where(and(eq(rateLimitEvents.key, key), gte(rateLimitEvents.createdAt, since)));
  const n = Number(row?.n ?? 0);
  if (n >= limit) return { limited: true, count: n };
  await db.insert(rateLimitEvents).values({ key, createdAt: now });
  // dọn bản ghi cũ hơn 1 ngày, thỉnh thoảng
  if (Math.random() < 0.02) {
    await db
      .delete(rateLimitEvents)
      .where(lt(rateLimitEvents.createdAt, new Date(now.getTime() - 86_400_000)));
  }
  return { limited: false, count: n + 1 };
}
