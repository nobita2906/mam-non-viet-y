/**
 * Tạo tài khoản quản trị. Chạy ở máy, nhập mật khẩu tương tác (không ghi ra màn hình, không vào lịch sử lệnh).
 *   pnpm admin:create                 -> hỏi email, tên, quyền, mật khẩu
 *   pnpm admin:create --role editor   -> tạo biên tập viên
 * Chỉ dùng cho máy không có TTY (CI, test tự động): đặt ADMIN_PASSWORD trong biến môi trường.
 */
import "./env";
import readline from "node:readline";
import { getDb } from "../lib/db/connect";
import { createUser } from "../lib/auth/users";

function ask(q: string, hidden = false): Promise<string> {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) {
      const rlAny = rl as unknown as { _writeToOutput: (s: string) => void; output: NodeJS.WriteStream };
      rlAny._writeToOutput = (s: string) => {
        if (s.includes(q)) rlAny.output.write(s);
        else rlAny.output.write("*");
      };
    }
    rl.question(q, (a) => {
      rl.close();
      if (hidden) process.stdout.write("\n");
      resolve(a.trim());
    });
  });
}

function arg(name: string) {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

async function main() {
  const email = arg("email") || (await ask("Email: "));
  const name = arg("name") || (await ask("Tên hiển thị: "));
  const roleArg = arg("role") || "admin";
  if (roleArg !== "admin" && roleArg !== "editor") throw new Error("--role chỉ nhận admin hoặc editor");
  const canView = process.argv.includes("--can-view-registrations");
  let password = process.env.ADMIN_PASSWORD || "";
  if (!password) {
    password = await ask("Mật khẩu (tối thiểu 10 ký tự): ", true);
    const again = await ask("Nhập lại mật khẩu: ", true);
    if (password !== again) throw new Error("Hai lần nhập mật khẩu không khớp.");
  }
  const db = await getDb();
  await createUser(db, { email, name, password, role: roleArg, canViewRegistrations: canView });
  console.log(`Đã tạo tài khoản ${roleArg}: ${email.trim().toLowerCase()}`);
  process.exit(0);
}
main().catch((e) => {
  console.error("Lỗi:", e instanceof Error ? e.message : e);
  process.exit(1);
});
