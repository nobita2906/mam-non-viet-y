import { describe, expect, it } from "vitest";
import { formatVnPhone, normalizeVnPhone } from "@/lib/registrations/phone";
import { escapeCsvCell, toCsv } from "@/lib/registrations/csv";

describe("chuẩn hoá SĐT", () => {
  it.each([
    ["0363.839.446", "0363839446"],
    ["0363 839 446", "0363839446"],
    ["+84 363 839 446", "0363839446"],
    ["84363839446", "0363839446"],
    ["(036) 383-9446", "0363839446"],
  ])("%s -> %s", (a, b) => expect(normalizeVnPhone(a)).toBe(b));

  it.each(["123", "03638394461", "abc0363839446", "0063839446", ""])("từ chối %s", (a) =>
    expect(normalizeVnPhone(a)).toBeNull(),
  );

  it("định dạng hiển thị", () => expect(formatVnPhone("0363839446")).toBe("0363 839 446"));
});

describe("CSV chặn chèn công thức", () => {
  it.each(["=HYPERLINK(\"http://x\",\"bam\")", "+1+1", "-2+3", "@SUM(A1)", "\t=1", " =1+1"])(
    "thêm ' trước %s",
    (v) => {
      const out = escapeCsvCell(v);
      expect(out.replace(/^"/, "").startsWith("'")).toBe(true);
    },
  );
  it("bọc ngoặc kép và nhân đôi dấu \"", () => {
    expect(escapeCsvCell('a,"b"')).toBe('"a,""b"""');
    expect(escapeCsvCell("dòng 1\ndòng 2")).toBe('"dòng 1\ndòng 2"');
  });
  it("giữ nguyên chữ thường và tiếng Việt", () => expect(escapeCsvCell("Nguyễn Thị Hoa")).toBe("Nguyễn Thị Hoa"));
  it("có BOM UTF-8 và CRLF", () => {
    const csv = toCsv(["A", "B"], [["x", "=1"]]);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv).toBe("﻿A,B\r\nx,'=1\r\n");
  });
});
