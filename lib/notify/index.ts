import { eq } from "drizzle-orm";
import { registrations, type Registration } from "../db/schema";
import type { Db } from "../db/connect";

/**
 * Báo cho nhà trường khi có đăng ký mới, kiểu adapter.
 * Kênh chọn bằng NOTIFY_CHANNEL. Anh Đăng chưa chọn kênh nên hiện chỉ có "log".
 * Thêm kênh (email Resend, Telegram, Zalo OA): viết một Notifier mới và đăng ký trong NOTIFIERS.
 */
export interface Notifier {
  readonly channel: string;
  send(reg: Registration): Promise<void>;
}

function maskPhone(p: string) {
  return p.length >= 4 ? p.slice(0, 3) + "****" + p.slice(-3) : "***";
}

/** Chỉ ghi log, không chứa họ tên hay SĐT đầy đủ (log của Vercel không phải nơi giữ dữ liệu cá nhân). */
export const logNotifier: Notifier = {
  channel: "log",
  async send(reg) {
    console.info(
      `[dang-ky-moi] id=${reg.id} co-so="${reg.campusLabel ?? ""}" lop="${reg.classLabel ?? ""}" sdt=${maskPhone(reg.phone)}`,
    );
  },
};

const NOTIFIERS: Record<string, Notifier> = { log: logNotifier };

let override: Notifier | null = null;
/** Chỉ dùng trong test. */
export function setNotifierForTests(n: Notifier | null) {
  override = n;
}

export function getNotifier(): Notifier {
  if (override) return override;
  const ch = (process.env.NOTIFY_CHANNEL || "log").trim();
  const n = NOTIFIERS[ch];
  if (!n) {
    console.warn(`[notify] Kênh "${ch}" chưa có, dùng log.`);
    return logNotifier;
  }
  return n;
}

/** Gửi báo cho 1 đăng ký, ghi notifiedAt hoặc notifyError. Không bao giờ ném lỗi ra ngoài. */
export async function notifyRegistration(db: Db, id: string): Promise<boolean> {
  const notifier = getNotifier();
  try {
    const [reg] = await db.select().from(registrations).where(eq(registrations.id, id)).limit(1);
    if (!reg) return false;
    await notifier.send(reg);
    await db
      .update(registrations)
      .set({ notifiedAt: new Date(), notifyError: null, notifyChannel: notifier.channel })
      .where(eq(registrations.id, id));
    return true;
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    console.error(`[notify] Lỗi gửi báo đăng ký ${id}: ${msg}`);
    try {
      await db
        .update(registrations)
        .set({ notifyError: msg.slice(0, 500), notifyChannel: notifier.channel })
        .where(eq(registrations.id, id));
    } catch {
      /* đã log */
    }
    return false;
  }
}
