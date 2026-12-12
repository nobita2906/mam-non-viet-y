import { beforeEach, describe, expect, it, vi } from "vitest";
import { count, eq } from "drizzle-orm";
import { freshDb } from "../helpers/db";
import type { Db } from "@/lib/db/connect";
import { campuses, classGroups, registrations } from "@/lib/db/schema";
import { createRegistration } from "@/lib/registrations/create";
import { MSG_MISSING, MSG_BAD_PHONE } from "@/lib/registrations/messages";
import { notifyRegistration, setNotifierForTests } from "@/lib/notify";
import { exportCsv } from "@/lib/registrations/admin";

const valid = {
  HoVaTen: "Nguyễn Thị Hoa",
  DoTuoi: "Bé Bo 2 tuổi",
  CoSoQuanTam: "Cơ sở 1: 511/14 Tô Ngọc Vân, Thới An",
  ChuongTrinh: "Nhà trẻ: 12 - 24 tháng",
  SoDienThoai: "0363.839.446",
  Email: "",
};

let db: Db;
const rows = async () => db.select().from(registrations);

beforeEach(async () => {
  db = await freshDb();
  setNotifierForTests(null);
});

describe("seed", () => {
  it("đúng 2 cơ sở và 7 lớp", async () => {
    expect(Number((await db.select({ n: count() }).from(campuses))[0]!.n)).toBe(2);
    expect(Number((await db.select({ n: count() }).from(classGroups))[0]!.n)).toBe(7);
  });
});

describe("tạo đăng ký", () => {
  it("hợp lệ thì có 1 dòng, map cơ sở và lớp, chuẩn hoá SĐT", async () => {
    const r = await createRegistration(db, valid, { ipHash: "ip1" });
    expect(r.ok).toBe(true);
    const all = await rows();
    expect(all).toHaveLength(1);
    expect(all[0]!.phone).toBe("0363839446");
    expect(all[0]!.campusId).not.toBeNull();
    expect(all[0]!.classGroupId).not.toBeNull();
    expect(all[0]!.campusLabel).toBe(valid.CoSoQuanTam);
    expect(all[0]!.status).toBe("new");
  });

  it("thiếu tên hoặc SĐT thì 400 với đúng câu báo lỗi cũ", async () => {
    for (const bad of [{ ...valid, HoVaTen: "  " }, { ...valid, SoDienThoai: "" }, {}]) {
      const r = await createRegistration(db, bad, { ipHash: "ip-" + Math.random() });
      expect(r).toEqual({ ok: false, status: 400, error: MSG_MISSING });
    }
    expect(await rows()).toHaveLength(0);
  });

  it("SĐT sai thì 400", async () => {
    const r = await createRegistration(db, { ...valid, SoDienThoai: "12345" }, { ipHash: "ip2" });
    expect(r).toEqual({ ok: false, status: 400, error: MSG_BAD_PHONE });
  });

  it("lớp hay cơ sở lạ vẫn lưu, khoá ngoại trống, giữ chữ", async () => {
    const r = await createRegistration(
      db,
      { ...valid, CoSoQuanTam: "Cơ sở 3: chưa có", ChuongTrinh: "Lớp năng khiếu" },
      { ipHash: "ip3" },
    );
    expect(r.ok).toBe(true);
    const [row] = await rows();
    expect(row!.campusId).toBeNull();
    expect(row!.classGroupId).toBeNull();
    expect(row!.campusLabel).toBe("Cơ sở 3: chưa có");
    expect(row!.classLabel).toBe("Lớp năng khiếu");
  });

  it("honeypot có chữ thì không lưu nhưng trả như thành công", async () => {
    const r = await createRegistration(db, { ...valid, website: "http://spam" }, { ipHash: "ip4" });
    expect(r).toEqual({ ok: true, id: null, ignored: true });
    expect(await rows()).toHaveLength(0);
  });

  it("quá 5 lần trong 10 phút cùng IP thì 429, IP khác vẫn gửi được, qua 10 phút thì gửi lại được", async () => {
    const t0 = new Date("2026-12-12T03:00:00Z");
    for (let i = 0; i < 5; i++) {
      const r = await createRegistration(db, valid, { ipHash: "same", now: new Date(t0.getTime() + i * 1000) });
      expect(r.ok).toBe(true);
    }
    const sixth = await createRegistration(db, valid, { ipHash: "same", now: new Date(t0.getTime() + 6000) });
    expect(sixth).toMatchObject({ ok: false, status: 429 });
    expect((await createRegistration(db, valid, { ipHash: "other", now: t0 })).ok).toBe(true);
    const later = await createRegistration(db, valid, { ipHash: "same", now: new Date(t0.getTime() + 11 * 60_000) });
    expect(later.ok).toBe(true);
  });

  it("chỉ giữ nguồn utm hợp lệ", async () => {
    await createRegistration(
      db,
      { ...valid, source: { page: "/", utm_source: "facebook", evil: "x" } },
      { ipHash: "ip5" },
    );
    const [row] = await rows();
    expect(row!.source).toEqual({ page: "/", utm_source: "facebook" });
  });
});

describe("báo cho trường", () => {
  it("kênh log: ghi notifiedAt", async () => {
    const info = vi.spyOn(console, "info").mockImplementation(() => {});
    const r = await createRegistration(db, valid, { ipHash: "n1" });
    expect(await notifyRegistration(db, (r as { id: string }).id)).toBe(true);
    const [row] = await rows();
    expect(row!.notifiedAt).not.toBeNull();
    expect(row!.notifyChannel).toBe("log");
    // log không chứa họ tên, SĐT đầy đủ
    const logged = info.mock.calls.flat().join(" ");
    expect(logged).not.toContain("Nguyễn Thị Hoa");
    expect(logged).not.toContain("0363839446");
    info.mockRestore();
  });

  it("dịch vụ gửi lỗi thì đăng ký vẫn còn và có notifyError", async () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    setNotifierForTests({ channel: "fake", send: async () => { throw new Error("SMTP sập"); } });
    const r = await createRegistration(db, valid, { ipHash: "n2" });
    expect(await notifyRegistration(db, (r as { id: string }).id)).toBe(false);
    const [row] = await rows();
    expect(row!.notifiedAt).toBeNull();
    expect(row!.notifyError).toBe("SMTP sập");
    err.mockRestore();
  });
});

describe("xuất CSV", () => {
  it("tên =HYPERLINK(...) ra chữ thường, SĐT giữ số 0 đầu", async () => {
    await createRegistration(db, { ...valid, HoVaTen: '=HYPERLINK("http://x","bam")' }, { ipHash: "c1" });
    const csv = await exportCsv(db, {});
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv).toContain(`"'=HYPERLINK(""http://x"",""bam"")"`);
    expect(csv).toContain("0363 839 446");
    expect(csv).not.toMatch(/(^|,)=HYPERLINK/m);
  });

  it("lọc theo cơ sở 'other' chỉ ra đăng ký lạ", async () => {
    await createRegistration(db, valid, { ipHash: "f1" });
    await createRegistration(db, { ...valid, CoSoQuanTam: "Lạ" }, { ipHash: "f2" });
    const csv = await exportCsv(db, { campus: "other" });
    expect(csv.trim().split("\r\n")).toHaveLength(2);
    const id = (await db.select().from(campuses).where(eq(campuses.code, "co-so-1")))[0]!.id;
    const csv1 = await exportCsv(db, { campus: id });
    expect(csv1.trim().split("\r\n")).toHaveLength(2);
  });
});
