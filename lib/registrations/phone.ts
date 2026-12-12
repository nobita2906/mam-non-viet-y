/**
 * Chuẩn hoá SĐT Việt Nam: bỏ khoảng trắng, dấu chấm, gạch, ngoặc; +84 hoặc 84 đầu thành 0.
 * Trả null nếu sau chuẩn hoá không phải đúng 10 số bắt đầu bằng 0.
 */
export function normalizeVnPhone(raw: string): string | null {
  let s = raw.trim().replace(/[\s.\-() ]/g, "");
  if (s.startsWith("+84")) s = "0" + s.slice(3);
  else if (s.startsWith("0084")) s = "0" + s.slice(4);
  else if (/^84\d{9}$/.test(s)) s = "0" + s.slice(2);
  return /^0[1-9]\d{8}$/.test(s) ? s : null;
}

/** 0363839446 -> 0363 839 446 (dễ đọc, Excel coi là chữ nên không mất số 0 đầu) */
export function formatVnPhone(p: string): string {
  return /^\d{10}$/.test(p) ? `${p.slice(0, 4)} ${p.slice(4, 7)} ${p.slice(7)}` : p;
}
