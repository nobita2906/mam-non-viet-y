import { NextResponse } from "next/server";
import { getDb } from "@/lib/db/client";
import { createRegistration } from "@/lib/registrations/create";
import { MSG_SERVER } from "@/lib/registrations/messages";
import { notifyRegistration } from "@/lib/notify";
import { runAfterResponse } from "@/lib/defer";
import { getClientIp, hashIp } from "@/lib/ip";
import { isSameOrigin } from "@/lib/origin";

export const runtime = "nodejs";

/** Nhận form đăng ký công khai. Không trả dữ liệu đăng ký nào ra ngoài. */
export async function POST(req: Request) {
  if (!isSameOrigin(req)) {
    return NextResponse.json({ ok: false, error: "Nguồn gửi không hợp lệ." }, { status: 403 });
  }
  const ct = req.headers.get("content-type") || "";
  let body: unknown;
  try {
    if (ct.includes("application/json")) {
      const text = await req.text();
      if (text.length > 20_000) return NextResponse.json({ ok: false, error: MSG_SERVER }, { status: 413 });
      body = JSON.parse(text);
    } else {
      body = Object.fromEntries((await req.formData()).entries());
    }
  } catch {
    body = {};
  }

  try {
    const db = await getDb();
    const res = await createRegistration(db, body, {
      ipHash: hashIp(getClientIp(req.headers)),
      userAgent: req.headers.get("user-agent"),
    });
    if (!res.ok) return NextResponse.json({ ok: false, error: res.error }, { status: res.status });
    if (res.id) {
      const id = res.id;
      runAfterResponse(() => notifyRegistration(db, id));
    }
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (e) {
    console.error("[api/registrations]", e instanceof Error ? e.message : e);
    return NextResponse.json({ ok: false, error: MSG_SERVER }, { status: 500 });
  }
}
