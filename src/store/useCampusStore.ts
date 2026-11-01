import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  TEACHER_CLASSES,
  INSTITUTIONAL_ANNOUNCEMENTS,
  ALL_TEACHER_CLASSES_DATA,
  type ClassGradebookData,
} from "../mocks/academicData";
import type { User } from "../types/user";
import { useAuthStore } from "./useAuthStore";
import { emptyStudent, normalizeBook } from "../lib/grades";
export type Sender = "Administración" | "Finanzas" | "Maestro/a" | "Admin Sys";
export interface Notice {
  id: string;
  title: string;
  description: string;
  sender: Sender;
  author: string;
  audience: "ALL" | "STUDENT" | "TEACHER" | "ADMIN" | "COURSE";
  courseCodes: string[];
  date: string;
}
export interface CampusCourse {
  code: string;
  name: string;
  teacherId: string;
  teacherName: string;
  schedule: string;
  cycle: string;
  startDate: string;
  endDate: string;
  weeks: number;
  enrollmentOpen: boolean;
}
export interface Enrollment {
  courseCode: string;
  userId: string;
  studentCode: string;
  studentName: string;
  email: string;
}
export interface ProfileRequest {
  user: User;
  data: Record<string, unknown>;
  date: string;
  paymentPreference: "NOW" | "LATER";
  financeStatus: "Pendiente de pago";
  emailRecipient: string;
  emailStatus: "Pendiente de integración";
}
export interface LearningEntry {
  id: string;
  evaluationId: string;
  courseCode: string;
  week: number;
  kind: "READING" | "FORUM" | "QUIZ" | "FINAL" | "ESSAY" | "EXPERIENCE";
  userId: string;
  studentName: string;
  studentCode: string;
  text: string;
  fileName?: string;
  fileData?: string;
  score?: number;
  feedback?: string;
  date: string;
  parentId?: string;
  answers?: number[];
}
export interface CampusEvent {
  id: string;
  title: string;
  date: string;
  details: string;
  audience: "ALL" | "STUDENT" | "TEACHER";
}
export interface Evaluation {
  id: string;
  courseCode: string;
  week: number;
  kind: LearningEntry["kind"];
  title: string;
  instructions: string;
  maxPoints: number;
  questions?: {
    prompt: string;
    options: string[];
    correct: number;
  }[];
}
interface CampusState {
  catalogDocuments: Record<
    string,
    {
      name: string;
      data: string;
    }
  >;
  setCatalogDocument: (cycle: string, name: string, data: string) => void;
  courses: CampusCourse[];
  enrollments: Enrollment[];
  notices: Notice[];
  requests: ProfileRequest[];
  entries: LearningEntry[];
  events: CampusEvent[];
  evaluations: Evaluation[];
  finalReports: Record<string, string>;
  gradebooks: Record<string, ClassGradebookData>;
  registerProfile: (user: User, data: Record<string, unknown>) => void;
  enroll: (code: string) => void;
  publishNotice: (notice: Omit<Notice, "id" | "date" | "author">) => void;
  addEntry: (
    entry: Omit<
      LearningEntry,
      "id" | "date" | "userId" | "studentName" | "studentCode"
    >,
  ) => void;
  gradeEntry: (id: string, score: number, feedback: string) => void;
  finalize: (code: string) => void;
  reopen: (code: string) => void;
  updateCourse: (code: string, changes: Partial<CampusCourse>) => void;
  addEvent: (event: Omit<CampusEvent, "id">) => void;
  addEvaluation: (evaluation: Omit<Evaluation, "id">) => void;
  setGradebooks: (books: Record<string, ClassGradebookData>) => void;
}
const isAdmin = () =>
  useAuthStore.getState().role === "ADMIN" &&
  useAuthStore.getState().isAuthenticated;
export const teacherCanAccess = (c: CampusCourse, user: User | null) =>
  !!user &&
  (user.role === "ADMIN" ||
    (c.teacherId === user.id &&
      c.endDate >= new Date().toLocaleDateString("sv-SE")));
const seedCourses: CampusCourse[] = TEACHER_CLASSES.map((c) => ({
  code: c.code,
  name: c.name,
  teacherId: "usr-teacher-001",
  teacherName: "Dr. Juan Pérez",
  schedule: c.schedule,
  cycle: "Ciclo de demostración",
  startDate: "2026-11-01",
  endDate: "2027-03-27",
  weeks: 6,
  enrollmentOpen: true,
}));
const seedEvaluations: Evaluation[] = seedCourses.flatMap((c) =>
  Array.from({ length: 6 }, (_, i) => i + 1).flatMap((week) => [
    {
      id: `${c.code}-${week}-READING`,
      courseCode: c.code,
      week,
      kind: "READING" as const,
      title: `Reporte de Lectura ${week}`,
      instructions:
        "Consulta la lectura asignada en el sílabo y entrega tu reporte en Word o PDF.",
      maxPoints: 5,
    },
    {
      id: `${c.code}-${week}-FORUM`,
      courseCode: c.code,
      week,
      kind: "FORUM" as const,
      title: `Foro ${week}`,
      instructions:
        "¿Cómo aplicarías los principios de esta semana a tu contexto ministerial? Fundamenta tu respuesta y dialoga con tus compañeros.",
      maxPoints: 5,
    },
    {
      id: `${c.code}-${week}-QUIZ`,
      courseCode: c.code,
      week,
      kind: "QUIZ" as const,
      title: `Quiz ${week}`,
      instructions:
        "Cuestionario de ejemplo para revisión del flujo. Las preguntas definitivas serán definidas por UTLA.",
      maxPoints: 5,
      questions: [
        {
          prompt: "¿Cuántos libros tiene el Nuevo Testamento?",
          options: ["27", "39", "66"],
          correct: 0,
        },
        {
          prompt: "Verdadero o falso: Hechos forma parte del Nuevo Testamento.",
          options: ["Verdadero", "Falso"],
          correct: 0,
        },
      ],
    },
  ]),
);
const initialBooks = Object.fromEntries(
  Object.entries(ALL_TEACHER_CLASSES_DATA).map(([code, b]) => [
    code,
    normalizeBook(b),
  ]),
);
export const useCampusStore = create<CampusState>()(
  persist(
    (set, get) => ({
      catalogDocuments: {},
      setCatalogDocument: (cycle, name, data) => {
        if (isAdmin())
          set((s) => ({
            catalogDocuments: {
              ...s.catalogDocuments,
              [cycle]: { name, data },
            },
          }));
      },
      courses: seedCourses,
      enrollments: [
        {
          courseCode: "CEB103",
          userId: "usr-student-001",
          studentCode: "77321113",
          studentName: "Juan Carlos López",
          email: "j.lopez@estudiantes.myutla.org",
        },
      ],
      notices: INSTITUTIONAL_ANNOUNCEMENTS.map((a, i) => ({
        id: a.id,
        title: a.title,
        description: a.description,
        sender: i === 1 ? "Finanzas" : "Administración",
        author: "UTLA",
        audience: a.targetRole || "ALL",
        courseCodes: [],
        date: a.date,
      })),
      requests: [],
      entries: [],
      events: [],
      evaluations: seedEvaluations,
      finalReports: {},
      gradebooks: initialBooks,
      registerProfile: (user, data) =>
        set((s) => ({
          requests: [
            {
              user,
              data,
              date: new Date().toISOString(),
              paymentPreference: data.payNow ? "NOW" : "LATER",
              financeStatus: "Pendiente de pago",
              emailRecipient: "abtc.utla@gmail.com",
              emailStatus: "Pendiente de integración",
            },
            ...s.requests,
          ],
        })),
      enroll: (code) => {
        const user = useAuthStore.getState().user;
        const course = get().courses.find((c) => c.code === code);
        if (
          !user ||
          user.role !== "STUDENT" ||
          !course?.enrollmentOpen ||
          get().finalReports[code] ||
          get().enrollments.some(
            (e) => e.courseCode === code && e.userId === user.id,
          )
        )
          return;
        set((s) => {
          const book = s.gradebooks[code];
          const row = emptyStudent(
            user.studentId || user.id,
            user.name,
            user.email,
            user.phone,
          );
          const rows =
            book && !book.rows.some((r) => r.code === row.code)
              ? [...book.rows, { ...row, index: book.rows.length + 1 }]
              : book?.rows;
          return {
            enrollments: [
              ...s.enrollments,
              {
                courseCode: code,
                userId: user.id,
                studentCode: user.studentId || user.id,
                studentName: user.name,
                email: user.email,
              },
            ],
            gradebooks: book
              ? {
                  ...s.gradebooks,
                  [code]: normalizeBook({ ...book, rows: rows! }),
                }
              : s.gradebooks,
          };
        });
      },
      publishNotice: (notice) => {
        const user = useAuthStore.getState().user;
        if (!user) return;
        if (
          user.role === "TEACHER" &&
          (notice.sender !== "Maestro/a" ||
            notice.audience !== "COURSE" ||
            !notice.courseCodes.length ||
            notice.courseCodes.some(
              (code) =>
                !get().courses.some(
                  (c) => c.code === code && teacherCanAccess(c, user),
                ),
            ))
        )
          return;
        if (user.role === "STUDENT") return;
        set((s) => ({
          notices: [
            {
              ...notice,
              id: crypto.randomUUID(),
              date: new Date().toISOString(),
              author: user.name,
            },
            ...s.notices,
          ],
        }));
      },
      addEntry: (entry) => {
        const user = useAuthStore.getState().user;
        if (
          !user ||
          user.role !== "STUDENT" ||
          !get().enrollments.some(
            (e) => e.courseCode === entry.courseCode && e.userId === user.id,
          ) ||
          get().finalReports[entry.courseCode]
        )
          return;
        const evaluation = get().evaluations.find(
          (e) => e.id === entry.evaluationId,
        );
        if (
          !evaluation ||
          evaluation.courseCode !== entry.courseCode ||
          evaluation.week !== entry.week ||
          evaluation.kind !== entry.kind
        )
          return;
        let score: number | undefined;
        if (entry.kind === "QUIZ" && evaluation.questions?.length) {
          if (entry.answers?.length !== evaluation.questions.length) return;
          score =
            (evaluation.questions.reduce(
              (n, q, i) => n + (entry.answers![i] === q.correct ? 1 : 0),
              0,
            ) /
              evaluation.questions.length) *
            evaluation.maxPoints;
        }
        set((s) => {
          const next = {
            ...entry,
            score,
            id: crypto.randomUUID(),
            date: new Date().toISOString(),
            userId: user.id,
            studentName: user.name,
            studentCode: user.studentId || user.id,
          };
          return {
            entries:
              entry.kind === "FORUM"
                ? [...s.entries, next]
                : [
                    ...s.entries.filter(
                      (e) =>
                        !(
                          e.evaluationId === entry.evaluationId &&
                          e.userId === user.id
                        ),
                    ),
                    next,
                  ],
          };
        });
      },
      gradeEntry: (id, score, feedback) => {
        const entry = get().entries.find((e) => e.id === id);
        const user = useAuthStore.getState().user;
        const c = get().courses.find((c) => c.code === entry?.courseCode);
        const evaluation = get().evaluations.find(
          (e) => e.id === entry?.evaluationId,
        );
        if (
          !entry ||
          !c ||
          !teacherCanAccess(c, user) ||
          (get().finalReports[c.code] && !isAdmin()) ||
          !Number.isFinite(score) ||
          score < 0 ||
          score > (evaluation?.maxPoints || 5)
        )
          return;
        set((s) => ({
          entries: s.entries.map((e) =>
            e.id === id ? { ...e, score, feedback } : e,
          ),
        }));
      },
      finalize: (code) => {
        const c = get().courses.find((c) => c.code === code);
        if (!c || !teacherCanAccess(c, useAuthStore.getState().user)) return;
        set((s) => ({
          finalReports: { ...s.finalReports, [code]: new Date().toISOString() },
        }));
      },
      reopen: (code) => {
        if (!isAdmin()) return;
        set((s) => {
          const reports = { ...s.finalReports };
          delete reports[code];
          return { finalReports: reports };
        });
      },
      updateCourse: (code, changes) => {
        if (isAdmin())
          set((s) => ({
            courses: s.courses.map((c) =>
              c.code === code ? { ...c, ...changes, code: c.code } : c,
            ),
          }));
      },
      addEvent: (event) => {
        if (isAdmin())
          set((s) => ({
            events: [...s.events, { ...event, id: crypto.randomUUID() }],
          }));
      },
      addEvaluation: (evaluation) => {
        if (isAdmin())
          set((s) => ({
            evaluations: [
              ...s.evaluations,
              { ...evaluation, id: crypto.randomUUID() },
            ],
          }));
      },
      setGradebooks: (gradebooks) => {
        const user = useAuthStore.getState().user;
        if (!user || user.role === "STUDENT") return;
        set((s) => ({
          gradebooks: Object.fromEntries(
            Object.entries(s.gradebooks).map(([code, book]) => {
              const course = s.courses.find((c) => c.code === code);
              return [
                code,
                course &&
                teacherCanAccess(course, user) &&
                (!s.finalReports[code] || user.role === "ADMIN") &&
                gradebooks[code]
                  ? normalizeBook(gradebooks[code])
                  : book,
              ];
            }),
          ),
        }));
      },
    }),
    { name: "utla_campus_preview_v1", version: 1 },
  ),
);
export function visibleNotices(
  notices: Notice[],
  enrollments: Enrollment[],
  user: User | null,
) {
  if (!user) return [];
  return notices.filter(
    (n) =>
      n.audience === "ALL" ||
      n.audience === user.role ||
      (n.audience === "COURSE" &&
        (user.role === "STUDENT"
          ? enrollments.some(
              (e) =>
                e.userId === user.id && n.courseCodes.includes(e.courseCode),
            )
          : user.role === "ADMIN" || n.author === user.name)),
  );
}
