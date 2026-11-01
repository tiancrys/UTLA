import { Link } from "react-router-dom";
import { BookOpen, ArrowRight } from "lucide-react";
import { useCampusStore } from "../../store/useCampusStore";
import { useAuthStore } from "../../store/useAuthStore";
import { useTranslation } from "../../i18n/useLocale";
export function StudentCourses() {
  const t = useTranslation();
  const user = useAuthStore((s) => s.user);
  const { courses, enrollments, finalReports } = useCampusStore();
  const list = courses.filter((c) =>
    enrollments.some((e) => e.userId === user?.id && e.courseCode === c.code),
  );
  return (
    <div className="space-y-6">
      <header className="panel flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-utla-navy">
            {t("Mis clases", "My classes")}
          </h1>
          <p className="text-sm text-slate-500 mt-2">
            {t(
              "Tus cursos y actividades organizados por semana.",
              "Your courses and learning activities organized by week.",
            )}
          </p>
        </div>
        <Link className="btn-secondary" to="/student/catalog">
          {t("Ver catálogo de clases", "View class catalog")}
        </Link>
      </header>
      {!list.length && (
        <div className="panel text-sm text-slate-500">
          {t(
            "Todavía no tienes clases inscritas. Encuentra tu próximo curso en el catálogo.",
            "You have not enrolled in a class yet. Find your next course in the catalog.",
          )}
        </div>
      )}
      <div className="grid md:grid-cols-2 gap-5">
        {list.map((c) => (
          <article className="panel" key={c.code}>
            <div className="flex items-center gap-3">
              <BookOpen className="text-utla-gold" />
              <span className="font-mono text-xs font-bold">{c.code}</span>
              <span className="ml-auto text-xs bg-slate-100 rounded px-2 py-1">
                {finalReports[c.code]
                  ? t("Finalizada", "Completed")
                  : t("Inscrito", "Enrolled")}
              </span>
            </div>
            <h2 className="font-serif text-xl font-bold text-utla-navy mt-4">
              {c.name}
            </h2>
            <p className="text-sm text-slate-500 mt-3">
              {c.teacherName} · {c.schedule}
            </p>
            <p className="text-xs text-slate-500 mt-2">
              {c.cycle} · {c.weeks} {t("semanas", "weeks")}
            </p>
            <Link
              className="btn-primary mt-6 w-full"
              to={"/student/class/" + c.code}
            >
              {t("Entrar a clase", "Enter class")}
              <ArrowRight size={16} />
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
