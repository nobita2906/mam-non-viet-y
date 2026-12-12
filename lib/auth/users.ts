import { users } from "../db/schema";
import type { Db } from "../db/connect";
import { hashPassword, MIN_PASSWORD_LENGTH } from "./password";
import { normalizeEmail } from "./login";

export async function createUser(
  db: Db,
  input: { email: string; name: string; password: string; role: "admin" | "editor"; canViewRegistrations?: boolean },
) {
  const email = normalizeEmail(input.email);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Email không hợp lệ.");
  if (input.password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`Mật khẩu tối thiểu ${MIN_PASSWORD_LENGTH} ký tự.`);
  }
  const [u] = await db
    .insert(users)
    .values({
      email,
      name: input.name.trim() || email,
      passwordHash: await hashPassword(input.password),
      role: input.role,
      canViewRegistrations: input.role === "admin" ? true : !!input.canViewRegistrations,
      passwordChangedAt: new Date(),
    })
    .returning({ id: users.id });
  return u!.id;
}
