import test from "node:test";
import assert from "node:assert/strict";
const { useAuthStore: auth } = await import("../src/store/useAuthStore");
const {
  useCampusStore: campus,
  visibleNotices,
  teacherCanAccess,
} = await import("../src/store/useCampusStore");
const { authenticate, createDemoAccount, DEMO_ACCOUNTS, DEMO_PASSWORD } =
  await import("../src/lib/demoAccounts");
const { emptyStudent, recalculateRow, normalizeBook } =
  await import("../src/lib/grades");
const { gradeSheetData } = await import("../src/lib/gradeSheet");
const student = DEMO_ACCOUNTS.find((a) => a.role === "STUDENT")!;
const teacher = DEMO_ACCOUNTS.find((a) => a.role === "TEACHER")!;
const admin = DEMO_ACCOUNTS.find((a) => a.role === "ADMIN")!;
test("sesión vacía y credenciales incorrectas no dan acceso", async () => {
  assert.equal(auth.getState().isAuthenticated, false);
  assert.equal(await authenticate(teacher.email, "incorrecta"), null);
  assert.equal(
    (await authenticate(teacher.email, DEMO_PASSWORD))?.role,
    "TEACHER",
  );
});
test("perfil local: número único, email normalizado, contraseña sin texto plano y duplicados rechazados", async () => {
  const a = await createDemoAccount(
    { name: "Prueba A", email: " A@EXAMPLE.TEST " },
    "Clave2026!",
  );
  const b = await createDemoAccount(
    { name: "Prueba B", email: "b@example.test" },
    "Clave2026!",
  );
  assert.match(a.studentId!, /^7732\d{4}$/);
  assert.notEqual(a.studentId, b.studentId);
  assert.equal(a.email, "a@example.test");
  assert.ok(
    !localStorage.getItem("utla_demo_accounts_v1")!.includes("Clave2026!"),
  );
  assert.equal((await authenticate(a.email, "Clave2026!"))?.id, a.id);
  await assert.rejects(
    createDemoAccount({ name: "Duplicado", email: a.email }, "Clave2026!"),
    /EMAIL_EXISTS/,
  );
});
test("sesión temporal, cierre y cambio de rol no asignado", () => {
  auth.getState().login(student.role, student.email, student, false);
  assert.equal(localStorage.getItem("utla_session_v2"), null);
  assert.ok(sessionStorage.getItem("utla_session_v2"));
  auth.getState().switchRole("ADMIN");
  assert.equal(auth.getState().role, "STUDENT");
  auth.getState().logout();
  assert.equal(sessionStorage.getItem("utla_session_v2"), null);
  assert.equal(auth.getState().isAuthenticated, false);
});
test("inscripción idempotente crea alumno sin notas ni asistencias inventadas", () => {
  const user = {
    ...student,
    id: "test-enrollment",
    studentId: "77329999",
    name: "Estudiante nuevo",
  };
  auth.getState().login("STUDENT", user.email, user, false);
  campus.getState().enroll("CEB103");
  campus.getState().enroll("CEB103");
  assert.equal(
    campus.getState().enrollments.filter((e) => e.userId === user.id).length,
    1,
  );
  const row = campus
    .getState()
    .gradebooks.CEB103.rows.find((r) => r.code === user.studentId)!;
  assert.equal(row.gradePercentage, 0);
  assert.equal(row.aScore, 0);
  assert.deepEqual(Object.values(row.attendance), ["-", "-", "-", "-", "-"]);
});
test("audiencia de anuncios y acceso docente respetan curso y fecha", () => {
  auth.getState().login("TEACHER", teacher.email, teacher, false);
  campus
    .getState()
    .publishNotice({
      title: "Solo Hermenéutica",
      description: "Prueba",
      sender: "Maestro/a",
      audience: "COURSE",
      courseCodes: ["THEO-201"],
    });
  const state = campus.getState();
  assert.ok(
    !visibleNotices(state.notices, state.enrollments, student).some(
      (n) => n.title === "Solo Hermenéutica",
    ),
  );
  const course = state.courses[0];
  assert.equal(
    teacherCanAccess({ ...course, endDate: "2000-01-01" }, teacher),
    false,
  );
  assert.equal(
    teacherCanAccess({ ...course, teacherId: "otro" }, teacher),
    false,
  );
  const n = state.notices.length;
  auth.getState().login("STUDENT", student.email, student, false);
  campus
    .getState()
    .publishNotice({
      title: "No autorizado",
      description: "Prueba",
      sender: "Administración",
      audience: "ALL",
      courseCodes: [],
    });
  assert.equal(campus.getState().notices.length, n);
});
test("quiz automático, feedback, cierre persistente y reapertura administrativa", () => {
  auth.getState().login("STUDENT", student.email, student, false);
  const quiz = campus
    .getState()
    .evaluations.find(
      (e) => e.courseCode === "CEB103" && e.week === 1 && e.kind === "QUIZ",
    )!;
  campus
    .getState()
    .addEntry({
      evaluationId: quiz.id,
      courseCode: "CEB103",
      week: 1,
      kind: "QUIZ",
      text: "",
      answers: [0, 1],
    });
  const entry = campus
    .getState()
    .entries.find((e) => e.evaluationId === quiz.id)!;
  assert.equal(entry.score, 2.5);
  auth.getState().login("TEACHER", teacher.email, teacher, false);
  campus.getState().gradeEntry(entry.id, 4, "Comentario");
  assert.equal(
    campus.getState().entries.find((e) => e.id === entry.id)?.score,
    4,
  );
  campus.getState().finalize("CEB103");
  assert.ok(campus.getState().finalReports.CEB103);
  assert.ok(
    localStorage.getItem("utla_campus_preview_v1")!.includes("finalReports"),
  );
  campus.getState().gradeEntry(entry.id, 1, "Cambio bloqueado");
  assert.equal(
    campus.getState().entries.find((e) => e.id === entry.id)?.score,
    4,
  );
  campus.getState().reopen("CEB103");
  assert.ok(campus.getState().finalReports.CEB103);
  auth.getState().login("ADMIN", admin.email, admin, false);
  campus.getState().reopen("CEB103");
  assert.equal(campus.getState().finalReports.CEB103, undefined);
});
test("acta bloqueada y usuario estudiante no pueden cambiar la matriz", () => {
  auth.getState().login("TEACHER", teacher.email, teacher, false);
  campus.getState().finalize("CEB103");
  const original = campus.getState().gradebooks.CEB103.rows[0].t1;
  const books = structuredClone(campus.getState().gradebooks);
  books.CEB103.rows[0].t1 = 4;
  campus.getState().setGradebooks(books);
  assert.equal(campus.getState().gradebooks.CEB103.rows[0].t1, original);
  auth.getState().login("STUDENT", student.email, student, false);
  campus.getState().setGradebooks(books);
  assert.equal(campus.getState().gradebooks.CEB103.rows[0].t1, original);
});
test("cálculo, límites y resumen de notas se derivan de los puntos", () => {
  const row = recalculateRow({
    ...emptyStudent("77329998", "Ejemplo", "e@example.test"),
    t1: 3.3,
    f1: 2.5,
    t2: 3,
    f2: 2.5,
    t3: 3,
    t4: 2.5,
    f5: 3,
    t6: 2.5,
    aScore: 15,
    tgScore: 19,
    efScore: 28,
  });
  assert.equal(row.gradePercentage, 84.3);
  assert.equal(row.letterGrade, "B");
  assert.equal(recalculateRow({ ...row, efScore: 999 }).efScore, 30);
  const book = normalizeBook({
    ...campus.getState().gradebooks.CEB103,
    rows: [row, emptyStudent("0", "Sin evaluar", "n@example.test")],
  });
  assert.equal(book.meta.activeStudents, 2);
  assert.equal(book.meta.lowestScore, 0);
  assert.equal(book.meta.classAverage, 42.15);
  const data = gradeSheetData(book);
  assert.equal(
    (
      data[0]![0] as {
        columnSpan: number;
      }
    ).columnSpan,
    24,
  );
  assert.ok(
    data.some((row) =>
      row.some(
        (cell) =>
          typeof cell === "object" &&
          cell &&
          "value" in cell &&
          cell.value === "RESUMEN DEL CURSO",
      ),
    ),
  );
});


const { studentAssignments } = await import('../src/lib/campusViews');
test('tareas refleja las entregas y feedback del aula y separa alumnos y cursos', () => {
  const state = campus.getState();
  const tasks = studentAssignments(student, state.evaluations, state.entries, state.enrollments);
  const quiz = tasks.find(a => a.evaluation.kind === 'QUIZ' && a.evaluation.week === 1)!;
  assert.equal(quiz.status, 'GRADED');
  assert.equal(quiz.entry?.score, 4);
  assert.equal(quiz.entry?.feedback, 'Comentario');
  assert.ok(tasks.every(a => a.evaluation.courseCode === 'CEB103'));
  assert.ok(tasks.every(a => a.evaluation.kind !== 'FORUM'));
  const newcomer = { ...student, id: 'test-enrollment', studentId: '77329999' };
  const otherTasks = studentAssignments(newcomer, state.evaluations, state.entries, state.enrollments);
  assert.ok(otherTasks.length > 0);
  assert.ok(otherTasks.every(a => a.status === 'PENDING' && !a.entry));
  assert.deepEqual(studentAssignments(null, state.evaluations, state.entries, state.enrollments), []);
});
