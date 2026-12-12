import { notFound } from "next/navigation";
import { getDb } from "@/lib/db/client";
import { requireUser } from "@/lib/auth/next";
import { filterOptions, fmtDate, getRegistration, STATUS_LABEL } from "@/lib/registrations/admin";
import { formatVnPhone } from "@/lib/registrations/phone";
import { REGISTRATION_STATUSES } from "@/lib/db/schema";
import { EditForm, ResendForm } from "./forms";

export default async function RegistrationDetail({ params }: { params: Promise<{ id: string }> }) {
  await requireUser({ registrations: true });
  const { id } = await params;
  const db = await getDb();
  const [r, opts] = await Promise.all([getRegistration(db, id), filterOptions(db)]);
  if (!r) notFound();

  return (
    <>
      <p>
        <a href="/admin/dang-ky">&larr; Danh sách đăng ký</a>
      </p>
      <div className="adm-head">
        <h1>{r.parentName}</h1>
        <span className={`adm-badge ${r.status === "new" ? "new" : ""}`}>{STATUS_LABEL[r.status]}</span>
      </div>
      <div className="adm-grid2">
        <section className="adm-panel">
          <dl className="adm-dl">
            <dt>Thời gian gửi</dt>
            <dd>{fmtDate(r.createdAt)}</dd>
            <dt>Số điện thoại</dt>
            <dd>
              <a href={`tel:${r.phone}`}>{formatVnPhone(r.phone)}</a>
            </dd>
            <dt>Email</dt>
            <dd>{r.email || "Chưa cung cấp"}</dd>
            <dt>Bé (tên, tuổi)</dt>
            <dd>{r.childInfo}</dd>
            <dt>Cơ sở</dt>
            <dd>
              {r.campusLabel}
              {!r.campusName && r.campusLabel ? <span className="adm-mu"> (không khớp cơ sở nào)</span> : null}
            </dd>
            <dt>Lớp</dt>
            <dd>
              {r.classLabel}
              {!r.className && r.classLabel ? <span className="adm-mu"> (không khớp lớp nào)</span> : null}
            </dd>
            <dt>Đã liên hệ lúc</dt>
            <dd>{fmtDate(r.contactedAt) || "Chưa"}</dd>
            <dt>Nguồn</dt>
            <dd className="adm-mu">{r.source ? Object.entries(r.source).map(([k, v]) => `${k}: ${v}`).join(" · ") : ""}</dd>
            <dt>Báo cho trường</dt>
            <dd>
              {r.notifiedAt ? (
                <>
                  Đã báo lúc {fmtDate(r.notifiedAt)} qua {r.notifyChannel}
                </>
              ) : r.notifyError ? (
                <span className="adm-badge err">Lỗi: {r.notifyError}</span>
              ) : (
                "Chưa báo"
              )}
              {!r.notifiedAt ? <ResendForm id={r.id} /> : null}
            </dd>
          </dl>
        </section>
        <section className="adm-panel">
          <EditForm
            id={r.id}
            status={r.status}
            note={r.note ?? ""}
            assignedToId={r.assignedToId ?? ""}
            statuses={REGISTRATION_STATUSES.map((s) => ({ value: s, label: STATUS_LABEL[s] }))}
            staff={opts.staff}
          />
        </section>
      </div>
    </>
  );
}
