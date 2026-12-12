"use client";

import { useActionState } from "react";
import { resendNotifyAction, saveRegistrationAction, type SaveState } from "../actions";

type Props = {
  id: string;
  status: string;
  note: string;
  assignedToId: string;
  statuses: { value: string; label: string }[];
  staff: { id: string; name: string }[];
};

export function EditForm(p: Props) {
  const [state, action, pending] = useActionState<SaveState, FormData>(saveRegistrationAction, {});
  return (
    <form action={action}>
      <input type="hidden" name="id" value={p.id} />
      <label className="adm-field">
        <span>Trạng thái</span>
        <select name="status" defaultValue={p.status}>
          {p.statuses.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </label>
      <label className="adm-field">
        <span>Người phụ trách</span>
        <select name="assignedToId" defaultValue={p.assignedToId}>
          <option value="">Chưa gán</option>
          {p.staff.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </select>
      </label>
      <label className="adm-field">
        <span>Ghi chú của trường</span>
        <textarea name="note" defaultValue={p.note} maxLength={2000} />
      </label>
      {state.error ? <p className="adm-err">{state.error}</p> : null}
      {state.ok ? <p className="adm-ok">Đã lưu.</p> : null}
      <button className="adm-btn" type="submit" disabled={pending}>
        {pending ? "Đang lưu..." : "Lưu"}
      </button>
    </form>
  );
}

export function ResendForm({ id }: { id: string }) {
  const [state, action, pending] = useActionState<SaveState, FormData>(resendNotifyAction, {});
  return (
    <form action={action} style={{ marginTop: 12 }}>
      <input type="hidden" name="id" value={id} />
      {state.error ? <p className="adm-err">{state.error}</p> : null}
      {state.ok ? <p className="adm-ok">Đã gửi lại báo.</p> : null}
      <button className="adm-btn ghost" type="submit" disabled={pending}>
        {pending ? "Đang gửi..." : "Gửi lại báo cho trường"}
      </button>
    </form>
  );
}
