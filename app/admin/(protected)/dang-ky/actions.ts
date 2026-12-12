"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb } from "@/lib/db/client";
import { requireUser } from "@/lib/auth/next";
import { updateRegistration } from "@/lib/registrations/admin";
import { notifyRegistration } from "@/lib/notify";
import { REGISTRATION_STATUSES } from "@/lib/db/schema";

export type SaveState = { ok?: boolean; error?: string };

const schema = z.object({
  id: z.uuid(),
  status: z.enum(REGISTRATION_STATUSES),
  note: z.string().max(2000),
  assignedToId: z.union([z.uuid(), z.literal("")]),
});

export async function saveRegistrationAction(_p: SaveState, form: FormData): Promise<SaveState> {
  await requireUser({ registrations: true });
  const parsed = schema.safeParse({
    id: form.get("id"),
    status: form.get("status"),
    note: String(form.get("note") ?? ""),
    assignedToId: String(form.get("assignedToId") ?? ""),
  });
  if (!parsed.success) return { error: "Dữ liệu không hợp lệ." };
  const d = parsed.data;
  const db = await getDb();
  const ok = await updateRegistration(db, d.id, {
    status: d.status,
    note: d.note.trim() || null,
    assignedToId: d.assignedToId || null,
  });
  if (!ok) return { error: "Không tìm thấy đăng ký." };
  revalidatePath("/admin/dang-ky");
  return { ok: true };
}

export async function resendNotifyAction(_p: SaveState, form: FormData): Promise<SaveState> {
  await requireUser({ registrations: true });
  const id = z.uuid().safeParse(form.get("id"));
  if (!id.success) return { error: "Dữ liệu không hợp lệ." };
  const db = await getDb();
  const ok = await notifyRegistration(db, id.data);
  revalidatePath(`/admin/dang-ky/${id.data}`);
  return ok ? { ok: true } : { error: "Gửi lại chưa được, xem lỗi ở trên." };
}
