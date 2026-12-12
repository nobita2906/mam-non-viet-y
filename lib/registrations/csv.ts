/**
 * CSV mở được bằng Excel: UTF-8 có BOM, CRLF, dấu phẩy.
 * Chặn chèn công thức (CSV injection): ô bắt đầu bằng = + - @ tab CR được thêm ' phía trước.
 */
const DANGEROUS = /^[=+\-@\t\r]/;

export function escapeCsvCell(value: unknown): string {
  let s = value == null ? "" : String(value);
  // ký tự trắng/điều khiển đứng trước dấu = vẫn bị Excel hiểu là công thức
  if (DANGEROUS.test(s) || DANGEROUS.test(s.replace(/^[\s\u0000-\u001f]+/, ""))) s = "'" + s;
  if (/[",\r\n]/.test(s)) s = '"' + s.replace(/"/g, '""') + '"';
  return s;
}

export function toCsv(header: string[], rows: unknown[][]): string {
  const lines = [header, ...rows].map((r) => r.map(escapeCsvCell).join(","));
  return "﻿" + lines.join("\r\n") + "\r\n";
}
