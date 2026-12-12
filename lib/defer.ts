import { after } from "next/server";

/**
 * Chạy việc sau khi đã trả lời người dùng. Dùng after() của Next.js
 * (trên Vercel tương đương waitUntil), không thả nổi promise vì hàm có thể bị dừng.
 */
export function runAfterResponse(fn: () => Promise<unknown>) {
  after(fn);
}
