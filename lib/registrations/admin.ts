import { and, asc, count, desc, eq, isNotNull, isNull, or, type SQL } from "drizzle-orm";
import {
  campuses,
  classGroups,
  registrations,
  users,
  REGISTRATION_STATUSES,
  type RegistrationStatus,
} from "../db/schema";
import type { Db } from "../db/connect";
import { formatVnPhone } from "./phone";
import { toCsv } from "./csv";

export const STATUS_LABEL: Record<RegistrationStatus, string> = {
  new: "Mới",
  contacted: "Đã liên hệ",
  visited: "Đã tham quan",
  trial: "Đang học thử",
  enrolled: "Đã nhập học",
  cancelled: "Huỷ",
  spam: "Rác",
};

export type RegFilter = { status?: string; campus?: string; cls?: string; page?: number };
export const PAGE_SIZE = 50;

/** campus/cls: uuid, hoặc "other" = giá trị lạ (không map được). */
function whereOf(f: RegFilter): SQL | undefined {
  const c: SQL[] = [];
  if (f.status && (REGISTRATION_STATUSES as readonly string[]).includes(f.status)) {
    c.push(eq(registrations.status, f.status as RegistrationStatus));
  }
  const uuid = /^[0-9a-f-]{36}$/i;
  if (f.campus === "other") c.push(isNull(registrations.campusId));
  else if (f.campus && uuid.test(f.campus)) c.push(eq(registrations.campusId, f.campus));
  if (f.cls === "other") c.push(isNull(registrations.classGroupId));
  else if (f.cls && uuid.test(f.cls)) c.push(eq(registrations.classGroupId, f.cls));
  return c.length ? and(...c) : undefined;
}

const listCols = {
  id: registrations.id,
  createdAt: registrations.createdAt,
  parentName: registrations.parentName,
  childInfo: registrations.childInfo,
  phone: registrations.phone,
  email: registrations.email,
  campusLabel: registrations.campusLabel,
  campusName: campuses.label,
  classLabel: registrations.classLabel,
  className: classGroups.formLabel,
  status: registrations.status,
  note: registrations.note,
  assignedName: users.name,
  notifiedAt: registrations.notifiedAt,
  notifyError: registrations.notifyError,
};

function baseQuery(db: Db) {
  return db
    .select(listCols)
    .from(registrations)
    .leftJoin(campuses, eq(registrations.campusId, campuses.id))
    .leftJoin(classGroups, eq(registrations.classGroupId, classGroups.id))
    .leftJoin(users, eq(registrations.assignedToId, users.id));
}

export async function listRegistrations(db: Db, f: RegFilter) {
  const page = Math.max(1, Math.floor(f.page || 1));
  const where = whereOf(f);
  const [rows, [total]] = await Promise.all([
    baseQuery(db)
      .where(where)
      .orderBy(desc(registrations.createdAt))
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
    db.select({ n: count() }).from(registrations).where(where),
  ]);
  return { rows, total: Number(total?.n ?? 0), page };
}

/** Số đăng ký gửi báo lỗi (để hiện cảnh báo trong quản trị). */
export async function countNotifyErrors(db: Db) {
  const [r] = await db
    .select({ n: count() })
    .from(registrations)
    .where(and(isNull(registrations.notifiedAt), isNotNull(registrations.notifyError)));
  return Number(r?.n ?? 0);
}

export async function getRegistration(db: Db, id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const [r] = await db
    .select({ ...listCols, assignedToId: registrations.assignedToId, source: registrations.source, userAgent: registrations.userAgent, consentText: registrations.consentText, contactedAt: registrations.contactedAt, notifyChannel: registrations.notifyChannel })
    .from(registrations)
    .leftJoin(campuses, eq(registrations.campusId, campuses.id))
    .leftJoin(classGroups, eq(registrations.classGroupId, classGroups.id))
    .leftJoin(users, eq(registrations.assignedToId, users.id))
    .where(eq(registrations.id, id))
    .limit(1);
  return r ?? null;
}

export async function filterOptions(db: Db) {
  const [cs, cl, staff] = await Promise.all([
    db.select({ id: campuses.id, label: campuses.label }).from(campuses).orderBy(asc(campuses.sortOrder)),
    db.select({ id: classGroups.id, label: classGroups.formLabel }).from(classGroups).orderBy(asc(classGroups.sortOrder)),
    db
      .select({ id: users.id, name: users.name })
      .from(users)
      .where(and(eq(users.isActive, true), or(eq(users.role, "admin"), eq(users.canViewRegistrations, true))))
      .orderBy(asc(users.name)),
  ]);
  return { campuses: cs, classes: cl, staff };
}

export async function updateRegistration(
  db: Db,
  id: string,
  patch: { status: RegistrationStatus; note: string | null; assignedToId: string | null },
) {
  const [cur] = await db
    .select({ status: registrations.status, contactedAt: registrations.contactedAt })
    .from(registrations)
    .where(eq(registrations.id, id))
    .limit(1);
  if (!cur) return false;
  const contactedAt =
    cur.contactedAt ?? (patch.status !== "new" && patch.status !== "spam" ? new Date() : null);
  await db
    .update(registrations)
    .set({ status: patch.status, note: patch.note, assignedToId: patch.assignedToId, contactedAt })
    .where(eq(registrations.id, id));
  return true;
}

const fmtDate = (d: Date | null) =>
  d
    ? new Intl.DateTimeFormat("vi-VN", {
        timeZone: "Asia/Ho_Chi_Minh",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(d)
    : "";

export { fmtDate };

export async function exportCsv(db: Db, f: RegFilter) {
  const rows = await baseQuery(db).where(whereOf(f)).orderBy(desc(registrations.createdAt)).limit(20_000);
  const header = [
    "Thời gian",
    "Phụ huynh",
    "Bé (tên, tuổi)",
    "Số điện thoại",
    "Email",
    "Cơ sở",
    "Lớp",
    "Trạng thái",
    "Người phụ trách",
    "Ghi chú",
  ];
  const data = rows.map((r) => [
    fmtDate(r.createdAt),
    r.parentName,
    r.childInfo,
    formatVnPhone(r.phone),
    r.email,
    r.campusLabel,
    r.classLabel,
    STATUS_LABEL[r.status],
    r.assignedName,
    r.note,
  ]);
  return toCsv(header, data);
}
