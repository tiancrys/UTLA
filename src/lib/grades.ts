import type { StudentGradeRow } from "../types/gradeMatrix";
export const SCORE_LIMITS = {
  t1: 5,
  f1: 5,
  t2: 5,
  f2: 5,
  t3: 5,
  t4: 5,
  f5: 5,
  t6: 5,
  aScore: 15,
  tgScore: 20,
  efScore: 30,
} as const;
export type ScoreField = keyof typeof SCORE_LIMITS;
export function recalculateRow(row: StudentGradeRow): StudentGradeRow {
  const next = { ...row };
  for (const key of Object.keys(SCORE_LIMITS) as ScoreField[])
    next[key] = Math.min(
      SCORE_LIMITS[key],
      Math.max(0, Number.isFinite(next[key]) ? next[key] : 0),
    );
  const score = Math.min(
    100,
    (Object.keys(SCORE_LIMITS) as ScoreField[]).reduce(
      (sum, key) => sum + next[key],
      0,
    ),
  );
  return {
    ...next,
    gradePercentage: Math.round(score * 100) / 100,
    letterGrade:
      score >= 90 ? "A" : score >= 80 ? "B" : score >= 70 ? "C" : "F",
  };
}
export function emptyStudent(
  code: string,
  name: string,
  email: string,
  phone = "",
): StudentGradeRow {
  return {
    index: 0,
    code,
    name,
    email,
    phone,
    attendance: { d1: "-", d2: "-", d3: "-", d4: "-", d5: "-" },
    totalAttendance: 0,
    t1: 0,
    f1: 0,
    t2: 0,
    f2: 0,
    t3: 0,
    t4: 0,
    f5: 0,
    t6: 0,
    aScore: 0,
    tgScore: 0,
    efScore: 0,
    gradePercentage: 0,
    letterGrade: "F",
  };
}
export function normalizeBook<
  T extends {
    rows: StudentGradeRow[];
    meta: {
      highestScore: number;
      lowestScore: number;
      classAverage: number;
      activeStudents: number;
      totalRegistered: number;
      droppedStudents: number;
      auditorStudents: number;
    };
  },
>(book: T): T {
  const rows = book.rows.map((row, i) => ({
    ...recalculateRow(row),
    index: i + 1,
    totalAttendance: Object.values(row.attendance).filter(
      (c) => c === "A" || c === "W",
    ).length,
  }));
  const scores = rows.map((r) => r.gradePercentage);
  const dropped = rows.filter((r) =>
    Object.values(r.attendance).every((c) => c === "W"),
  ).length;
  const auditors = rows.filter((r) =>
    Object.values(r.attendance).every((c) => c === "O"),
  ).length;
  return {
    ...book,
    rows,
    meta: {
      ...book.meta,
      totalRegistered: rows.length,
      activeStudents: rows.length - dropped - auditors,
      droppedStudents: dropped,
      auditorStudents: auditors,
      highestScore: rows.length ? Math.max(...scores) : 0,
      lowestScore: rows.length ? Math.min(...scores) : 0,
      classAverage: rows.length
        ? Math.round((scores.reduce((n, s) => n + s, 0) / rows.length) * 100) /
          100
        : 0,
    },
  };
}
