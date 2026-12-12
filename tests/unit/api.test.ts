import { beforeEach, describe, expect, it, vi } from "vitest";

const deferred: Array<() => Promise<unknown>> = [];
vi.mock("@/lib/defer", () => ({ runAfterResponse: (fn: () => Promise<unknown>) => deferred.push(fn) }));

import { freshDb } from "../helpers/db";
import { registrations } from "@/lib/db/schema";
import type { Db } from "@/lib/db/connect";
import { POST } from "@/app/api/registrations/route";
import { setNotifierForTests } from "@/lib/notify";

let db: Db;
beforeEach(async () => {
  db = await freshDb();
  deferred.length = 0;
  setNotifierForTests({ channel: "test", send: async () => {} });
});

const req = (body: unknown, headers: Record<string, string> = {}) =>
  new Request("http://localhost:3000/api/registrations", {
    method: "POST",
    headers: { "content-type": "application/json", host: "localhost:3000", "x-forwarded-for": "1.2.3.4", ...headers },
    body: JSON.stringify(body),
  });

describe("POST /api/registrations", () => {
  it("201, lưu DB, báo cho trường chạy SAU khi trả lời, không trả dữ liệu đăng ký", async () => {
    const res = await POST(req({ HoVaTen: "Mẹ Bo", SoDienThoai: "0363839446", origin: "x" }, { origin: "http://localhost:3000" }));
    expect(res.status).toBe(201);
    expect(await res.json()).toEqual({ ok: true });
    expect(deferred).toHaveLength(1);
    let [row] = await db.select().from(registrations);
    expect(row!.notifiedAt).toBeNull();
    await deferred[0]!();
    [row] = await db.select().from(registrations);
    expect(row!.notifiedAt).not.toBeNull();
    expect(row!.ipHash).not.toContain("1.2.3.4");
  });

  it("400 khi thiếu thông tin", async () => {
    const res = await POST(req({ HoVaTen: "" }));
    expect(res.status).toBe(400);
    expect((await res.json()).error).toContain("Họ Tên và Số Điện Thoại");
  });

  it("403 khi gửi từ trang khác (Origin lạ)", async () => {
    const res = await POST(req({ HoVaTen: "a", SoDienThoai: "0363839446" }, { origin: "https://evil.example" }));
    expect(res.status).toBe(403);
    expect(await db.select().from(registrations)).toHaveLength(0);
  });

  it("429 sau 5 lần cùng IP", async () => {
    for (let i = 0; i < 5; i++) expect((await POST(req({ HoVaTen: "a", SoDienThoai: "0363839446" }))).status).toBe(201);
    expect((await POST(req({ HoVaTen: "a", SoDienThoai: "0363839446" }))).status).toBe(429);
  });

  it("JSON hỏng thì 400, không 500", async () => {
    const r = new Request("http://localhost:3000/api/registrations", {
      method: "POST",
      headers: { "content-type": "application/json", host: "localhost:3000" },
      body: "{hong",
    });
    expect((await POST(r)).status).toBe(400);
  });
});
