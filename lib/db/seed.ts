import { campuses, classGroups } from "./schema";
import { CAMPUS_SEED, CLASS_SEED } from "./seed-data";
import type { Db } from "./connect";

/** Chạy lại nhiều lần không tạo trùng (khoá theo code / formValue). */
export async function seedBase(db: Db) {
  for (const c of CAMPUS_SEED) {
    await db.insert(campuses).values({ ...c }).onConflictDoNothing({ target: campuses.code });
  }
  for (const c of CLASS_SEED) {
    await db
      .insert(classGroups)
      .values({ ...c })
      .onConflictDoNothing({ target: classGroups.formValue });
  }
}
