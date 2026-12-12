import { z } from "zod";
import { eq } from "drizzle-orm";
import { campuses, classGroups, registrations } from "../db/schema";
import type { Db } from "../db/connect";
import { normalizeVnPhone } from "./phone";
import { hitRateLimit } from "../rate-limit";
import { MSG_BAD_EMAIL, MSG_BAD_PHONE, MSG_MISSING, MSG_RATE_LIMIT } from "./messages";

export const REG_RATE_LIMIT = 5;
export const REG_RATE_WINDOW_MS = 10 * 60 * 1000;

const str = (max: number) =>
  z
    .unknown()
    .optional()
    .transform((v) => (typeof v === "string" ? v.trim().slice(0, max) : ""));

/** Tên ô giữ đúng name="" của form cũ trong index.html. */
export const registrationInput = z.object({
  HoVaTen: str(120),
  DoTuoi: str(200),
  CoSoQuanTam: str(200),
  ChuongTrinh: str(200),
  SoDienThoai: str(40),
  Email: str(200),
  website: str(200), // ô bẫy ẩn (honeypot)
  consentText: str(300),
  source: z.record(z.string(), z.unknown()).optional().catch(undefined),
});

export type CreateResult =
  | { ok: true; id: string | null; ignored?: boolean }
  | { ok: false; status: 400 | 429; error: string };

const SOURCE_KEYS = ["page", "referrer", "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];

function pickSource(src: Record<string, unknown> | undefined) {
  if (!src) return null;
  const out: Record<string, string> = {};
  for (const k of SOURCE_KEYS) {
    const v = src[k];
    if (typeof v === "string" && v) out[k] = v.slice(0, 300);
  }
  return Object.keys(out).length ? out : null;
}

export async function createRegistration(
  db: Db,
  raw: unknown,
  ctx: { ipHash: string; userAgent?: string | null; now?: Date },
): Promise<CreateResult> {
  const rl = await hitRateLimit(db, `reg:${ctx.ipHash}`, REG_RATE_LIMIT, REG_RATE_WINDOW_MS, ctx.now);
  if (rl.limited) return { ok: false, status: 429, error: MSG_RATE_LIMIT };

  const parsed = registrationInput.safeParse(raw ?? {});
  if (!parsed.success) return { ok: false, status: 400, error: MSG_MISSING };
  const d = parsed.data;

  // Bot điền ô bẫy: trả như thành công để bot không dò ra, không lưu.
  if (d.website) return { ok: true, id: null, ignored: true };

  if (!d.HoVaTen || !d.SoDienThoai) return { ok: false, status: 400, error: MSG_MISSING };
  const phone = normalizeVnPhone(d.SoDienThoai);
  if (!phone) return { ok: false, status: 400, error: MSG_BAD_PHONE };
  let email: string | null = null;
  if (d.Email) {
    if (!z.email().safeParse(d.Email).success) return { ok: false, status: 400, error: MSG_BAD_EMAIL };
    email = d.Email.toLowerCase();
  }

  // Map theo formValue; giá trị lạ vẫn lưu, chỉ để trống khoá ngoại và giữ chữ.
  const campus = d.CoSoQuanTam
    ? (await db.select().from(campuses).where(eq(campuses.formValue, d.CoSoQuanTam)).limit(1))[0]
    : undefined;
  const cls = d.ChuongTrinh
    ? (await db.select().from(classGroups).where(eq(classGroups.formValue, d.ChuongTrinh)).limit(1))[0]
    : undefined;

  const [row] = await db
    .insert(registrations)
    .values({
      parentName: d.HoVaTen,
      childInfo: d.DoTuoi || null,
      campusId: campus?.id ?? null,
      campusLabel: d.CoSoQuanTam || null,
      classGroupId: cls?.id ?? null,
      classLabel: d.ChuongTrinh || null,
      phone,
      email,
      consentText: d.consentText || null,
      source: pickSource(d.source),
      ipHash: ctx.ipHash,
      userAgent: ctx.userAgent?.slice(0, 300) ?? null,
      ...(ctx.now ? { createdAt: ctx.now } : {}),
    })
    .returning({ id: registrations.id });

  return { ok: true, id: row!.id };
}
