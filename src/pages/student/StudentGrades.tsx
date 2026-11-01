import { useCampusStore } from "../../store/useCampusStore";
import { useAuthStore } from "../../store/useAuthStore";
import { useTranslation } from "../../i18n/useLocale";
import { normalizeBook } from "../../lib/grades";
export function StudentGrades() {
  const t = useTranslation();
  const user = useAuthStore((s) => s.user);
  const {
    gradebooks,
    courses,
    enrollments,
    entries,
    evaluations,
    finalReports,
  } = useCampusStore();
  const enrolled = courses.filter((c) =>
    enrollments.some((e) => e.userId === user?.id && e.courseCode === c.code),
  );
  return (
    <div className="space-y-6">
      <header className="panel flex flex-wrap justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-utla-navy">
            {t(
              "Calificaciones y transcripción no oficial",
              "Grades and unofficial transcript",
            )}
          </h1>
          <p className="text-sm text-slate-500 mt-2">
            {user?.name} · {user?.studentId}
          </p>
        </div>
        <button
          className="btn-secondary no-print"
          onClick={() => window.print()}
        >
          {t("Imprimir transcripción", "Print transcript")}
        </button>
      </header>
      {!enrolled.length && (
        <p className="panel text-sm text-slate-500">
          {t(
            "Aún no tienes cursos inscritos.",
            "You have not enrolled in a course yet.",
          )}
        </p>
      )}
      {enrolled.map((c) => {
        const book = gradebooks[c.code]
          ? normalizeBook(gradebooks[c.code])
          : undefined;
        const row = book?.rows.find((r) => r.code === user?.studentId);
        const own = entries.filter(
          (e) => e.courseCode === c.code && e.userId === user?.id,
        );
        const present = row
          ? Object.values(row.attendance).filter((a) => a === "P" || a === "J")
              .length
          : 0;
        return (
          <section className="panel space-y-4" key={c.code}>
            <div className="flex justify-between gap-3">
              <h2 className="font-serif font-bold text-lg text-utla-navy">
                {c.code} · {c.name}
              </h2>
              <span className="text-xs text-slate-500">
                {finalReports[c.code]
                  ? t("Acta finalizada", "Finalized report")
                  : t("Provisional", "Provisional")}
              </span>
            </div>
            <div className="grid sm:grid-cols-3 gap-3 text-sm">
              <p className="bg-slate-50 p-3 rounded-xl">
                {t("Nota en acta", "Report grade")}:{" "}
                <strong>{row?.gradePercentage.toFixed(2) ?? "—"} / 100</strong>
              </p>
              <p className="bg-slate-50 p-3 rounded-xl">
                {t("Grado", "Letter grade")}:{" "}
                <strong>{row?.letterGrade ?? "—"}</strong>
              </p>
              <p className="bg-slate-50 p-3 rounded-xl">
                {t("Asistencia", "Attendance")}:{" "}
                <strong>
                  {present}/5 ({present * 20}%)
                </strong>
              </p>
            </div>
            <h3 className="text-sm font-semibold">
              {t("Evaluaciones del aula", "Classroom evaluations")}
            </h3>
            {own.length ? (
              <ul className="space-y-2 text-sm">
                {own.map((entry) => (
                  <li key={entry.id} className="p-3 border rounded-lg">
                    <div className="flex flex-wrap justify-between gap-2">
                      <span>
                        {
                          evaluations.find((e) => e.id === entry.evaluationId)
                            ?.title
                        }
                      </span>
                      <strong>
                        {entry.score === undefined
                          ? t("Pendiente de calificar", "Pending grading")
                          : entry.score.toFixed(2) +
                            " / " +
                            evaluations.find((e) => e.id === entry.evaluationId)
                              ?.maxPoints}
                      </strong>
                    </div>
                    {entry.feedback && (
                      <p className="text-xs text-slate-500 mt-2">
                        {entry.feedback}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-500">
                {t(
                  "Aún no hay entregas registradas.",
                  "No submissions recorded yet.",
                )}
              </p>
            )}
            <p className="text-xs text-amber-800">
              {t(
                "Las notas del aula y las del acta se muestran por separado hasta definir la ponderación institucional.",
                "Classroom and report grades are shown separately pending institutional weighting rules.",
              )}
            </p>
          </section>
        );
      })}
    </div>
  );
}
