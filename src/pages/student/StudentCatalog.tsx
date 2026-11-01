import { useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, Search, CheckCircle2 } from "lucide-react";
import { useCampusStore } from "../../store/useCampusStore";
import { useAuthStore } from "../../store/useAuthStore";
import { useTranslation } from "../../i18n/useLocale";
export function StudentCatalog() {
  const t = useTranslation();
  const { catalogDocuments, courses, enrollments, enroll, finalReports } =
    useCampusStore();
  const user = useAuthStore((s) => s.user);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState("");
  const [done, setDone] = useState("");
  const course = courses.find((c) => c.code === selected);
  return (
    <div className="space-y-6">
      <header className="panel flex flex-wrap gap-4 justify-between items-center">
        <div>
          <p className="text-xs text-utla-gold font-semibold">
            UTLA · {t("OFERTA ACADÉMICA", "COURSE OFFERINGS")}
          </p>
          <h1 className="font-serif text-2xl font-bold text-utla-navy mt-1">
            {t("Catálogo de clases", "Class catalog")}
          </h1>
          <p className="text-sm text-slate-500 mt-2">
            {t(
              "Consulta el ciclo disponible y registra tu inscripción.",
              "Browse the available term and enroll in a class.",
            )}
          </p>
        </div>
        <Link className="btn-secondary" to="/student/classes">
          {t("Mis clases", "My classes")}
        </Link>
      </header>
      {Object.entries(catalogDocuments || {}).map(([cycle, file]) => (
        <a
          key={cycle}
          className="btn-secondary mr-3"
          href={file.data}
          download={file.name}
        >
          {t("Descargar catálogo", "Download catalog")} · {cycle}
        </a>
      ))}
      <label className="field-label max-w-md">
        <span className="inline-flex gap-2 items-center">
          <Search size={15} />
          {t("Buscar clase", "Search classes")}
        </span>
        <input
          className="field"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("Nombre o código", "Name or code")}
        />
      </label>
      {done && (
        <p
          role="status"
          className="panel text-emerald-700 flex items-center gap-2"
        >
          <CheckCircle2 size={18} />
          {t("Inscripción registrada en", "Enrollment recorded for")} {done}.
        </p>
      )}
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
        {courses
          .filter((c) =>
            (c.name + " " + c.code)
              .toLowerCase()
              .includes(search.toLowerCase()),
          )
          .map((c) => {
            const registered = enrollments.some(
              (e) => e.userId === user?.id && e.courseCode === c.code,
            );
            return (
              <article className="panel flex flex-col" key={c.code}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold bg-amber-100 text-utla-navy px-2 py-1 rounded">
                    {c.code}
                  </span>
                  <BookOpen className="text-utla-gold" size={24} />
                </div>
                <h2 className="font-serif text-xl font-bold text-utla-navy mt-4">
                  {c.name}
                </h2>
                <dl className="space-y-2 mt-4 mb-6 text-xs text-slate-600">
                  <div>
                    <dt className="sr-only">{t("Docente", "Teacher")}</dt>
                    <dd>{c.teacherName}</dd>
                  </div>
                  <div>
                    <dt className="sr-only">{t("Horario", "Schedule")}</dt>
                    <dd>{c.schedule}</dd>
                  </div>
                  <div>
                    <dt className="sr-only">{t("Ciclo", "Term")}</dt>
                    <dd>{c.cycle}</dd>
                  </div>
                  <div>
                    <dt className="sr-only">{t("Periodo", "Dates")}</dt>
                    <dd>
                      {c.startDate} — {c.endDate}
                    </dd>
                  </div>
                  <div>
                    <dt className="sr-only">{t("Duración", "Duration")}</dt>
                    <dd>
                      {c.weeks} {t("semanas", "weeks")}
                    </dd>
                  </div>
                </dl>
                {registered ? (
                  <Link
                    className="btn-secondary mt-auto"
                    to={"/student/class/" + c.code}
                  >
                    {t("Entrar a clase", "Enter class")}
                  </Link>
                ) : (
                  <button
                    type="button"
                    className="btn-primary mt-auto"
                    disabled={!c.enrollmentOpen || !!finalReports[c.code]}
                    onClick={() => setSelected(c.code)}
                  >
                    {!c.enrollmentOpen || finalReports[c.code]
                      ? t("Inscripciones cerradas", "Enrollment closed")
                      : t("Inscribirse", "Enroll")}
                  </button>
                )}
              </article>
            );
          })}
      </div>
      {course && (
        <div className="fixed inset-0 z-50 bg-black/60 p-4 flex items-center justify-center">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="enroll-title"
            className="panel w-full max-w-md"
          >
            <h2 id="enroll-title" className="font-serif text-xl font-bold">
              {t("Confirmar inscripción", "Confirm enrollment")}
            </h2>
            <p className="my-5 text-sm">
              {course.code} · {course.name}
            </p>
            <p className="text-xs text-slate-500 mb-6">
              {t(
                "Tu nombre se agregará a la lista de estudiantes del docente. Esta inscripción es una demostración local.",
                "Your name will be added to the teacher’s roster. This is a local enrollment preview.",
              )}
            </p>
            <div className="flex gap-3 justify-end">
              <button
                autoFocus
                className="btn-secondary"
                onClick={() => setSelected("")}
              >
                {t("Cancelar", "Cancel")}
              </button>
              <button
                className="btn-primary"
                onClick={() => {
                  enroll(course.code);
                  setDone(course.code);
                  setSelected("");
                }}
              >
                {t("Confirmar", "Confirm")}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
