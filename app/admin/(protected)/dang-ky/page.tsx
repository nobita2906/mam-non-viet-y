import { getDb } from "@/lib/db/client";
import { requireUser } from "@/lib/auth/next";
import {
  countNotifyErrors,
  filterOptions,
  fmtDate,
  listRegistrations,
  PAGE_SIZE,
  STATUS_LABEL,
} from "@/lib/registrations/admin";
import { formatVnPhone } from "@/lib/registrations/phone";
import { REGISTRATION_STATUSES } from "@/lib/db/schema";

type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function RegistrationsPage({ searchParams }: { searchParams: SP }) {
  const user = await requireUser({ registrations: true });
  const sp = await searchParams;
  const f = { status: one(sp.status), campus: one(sp.campus), cls: one(sp.cls), page: Number(one(sp.page)) || 1 };
  const db = await getDb();
  const [{ rows, total, page }, opts, notifyErrors] = await Promise.all([
    listRegistrations(db, f),
    filterOptions(db),
    countNotifyErrors(db),
  ]);
  const qs = (extra: Record<string, string | number>) =>
    "?" +
    new URLSearchParams(
      Object.entries({ status: f.status, campus: f.campus, cls: f.cls, ...extra })
        .filter(([, v]) => v !== "" && v !== undefined)
        .map(([k, v]) => [k, String(v)]),
    ).toString();
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <>
      <div className="adm-head">
        <h1>Đăng ký tư vấn ({total})</h1>
        {user.role === "admin" ? (
          <a className="adm-btn" href={`/api/admin/registrations/export${qs({ page: "" })}`}>
            Xuất CSV (Excel)
          </a>
        ) : null}
      </div>
      {notifyErrors > 0 ? (
        <p className="adm-warn">
          Có {notifyErrors} đăng ký chưa báo được cho trường (gửi báo lỗi). Mở từng đăng ký có nhãn
          &quot;Báo lỗi&quot; để gửi lại.
        </p>
      ) : null}
      <form className="adm-filters" method="get">
        <select name="status" defaultValue={f.status} aria-label="Trạng thái">
          <option value="">Mọi trạng thái</option>
          {REGISTRATION_STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]}
            </option>
          ))}
        </select>
        <select name="campus" defaultValue={f.campus} aria-label="Cơ sở">
          <option value="">Mọi cơ sở</option>
          {opts.campuses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
          <option value="other">Khác / không chọn</option>
        </select>
        <select name="cls" defaultValue={f.cls} aria-label="Lớp">
          <option value="">Mọi lớp</option>
          {opts.classes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
          <option value="other">Khác / không chọn</option>
        </select>
        <button className="adm-btn ghost" type="submit">
          Lọc
        </button>
      </form>
      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Thời gian</th>
              <th>Phụ huynh</th>
              <th>Bé</th>
              <th>SĐT</th>
              <th>Cơ sở</th>
              <th>Lớp</th>
              <th>Trạng thái</th>
              <th>Phụ trách</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={8}>Chưa có đăng ký nào.</td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.id}>
                  <td data-l="Thời gian">{fmtDate(r.createdAt)}</td>
                  <td data-l="Phụ huynh">
                    <a href={`/admin/dang-ky/${r.id}`}>{r.parentName}</a>
                  </td>
                  <td data-l="Bé">{r.childInfo}</td>
                  <td data-l="SĐT">
                    <a href={`tel:${r.phone}`}>{formatVnPhone(r.phone)}</a>
                  </td>
                  <td data-l="Cơ sở">{r.campusName ?? r.campusLabel}</td>
                  <td data-l="Lớp">{r.className ?? r.classLabel}</td>
                  <td data-l="Trạng thái">
                    <span className={`adm-badge ${r.status === "new" ? "new" : ""}`}>{STATUS_LABEL[r.status]}</span>{" "}
                    {r.notifyError && !r.notifiedAt ? <span className="adm-badge err">Báo lỗi</span> : null}
                  </td>
                  <td data-l="Phụ trách">{r.assignedName}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div className="adm-pager">
        {page > 1 ? (
          <a className="adm-btn ghost" href={qs({ page: page - 1 })}>
            Trang trước
          </a>
        ) : null}
        <span className="adm-mu">
          Trang {page}/{pages}
        </span>
        {page < pages ? (
          <a className="adm-btn ghost" href={qs({ page: page + 1 })}>
            Trang sau
          </a>
        ) : null}
      </div>
    </>
  );
}
