import { hash, verify } from "@node-rs/argon2";

// argon2id (Algorithm.Argon2id = 2), tham số theo khuyến nghị OWASP: 19 MiB, 2 vòng.
const OPTS = { algorithm: 2, memoryCost: 19456, timeCost: 2, parallelism: 1 } as const;

export const MIN_PASSWORD_LENGTH = 10;

export function hashPassword(pw: string) {
  return hash(pw, OPTS);
}

export async function verifyPassword(hashStr: string, pw: string) {
  try {
    return await verify(hashStr, pw);
  } catch {
    return false;
  }
}

let dummy: Promise<string> | null = null;
/** Hash giả để so khi email không tồn tại, thời gian phản hồi như nhau. */
export function dummyHash() {
  if (!dummy) dummy = hashPassword("khong-ton-tai-" + Math.random());
  return dummy;
}
