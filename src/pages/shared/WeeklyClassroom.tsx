import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  BookOpen,
  FileText,
  MessageSquare,
  ClipboardCheck,
  Download,
  Send,
} from "lucide-react";
import {
  useCampusStore,
  teacherCanAccess,
  type Evaluation,
  type LearningEntry,
} from "../../store/useCampusStore";
import { useAuthStore } from "../../store/useAuthStore";
import { useTranslation } from "../../i18n/useLocale";
async function fileData(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("FILE_READ"));
    reader.readAsDataURL(file);
  });
}
function EntryGrade({
  entry,
  max,
  locked,
}: {
  entry: LearningEntry;
  max: number;
  locked: boolean;
}) {
  const t = useTranslation();
  const [score, setScore] = useState(
    entry.score === undefined ? "" : String(entry.score),
  );
  const [feedback, setFeedback] = useState(entry.feedback || "");
  const [saved, setSaved] = useState(false);
  const grade = useCampusStore((s) => s.gradeEntry);
  return (
    <form
      className="grid sm:grid-cols-[100px_1fr_auto] gap-3 mt-3 items-end"
      onSubmit={(e) => {
        e.preventDefault();
        grade(entry.id, Number(score), feedback);
        setSaved(true);
      }}
    >
      <label className="field-label">
        {t("Nota", "Score")} / {max}
        <input
          className="field"
          type="number"
          step="0.01"
          min={0}
          max={max}
          required
          value={score}
          disabled={locked}
          onChange={(e) => {
            setScore(e.target.value);
            setSaved(false);
          }}
        />
      </label>
      <label className="field-label">
        {t("Retroalimentación", "Feedback")}
        <input
          className="field"
          value={feedback}
          disabled={locked}
          onChange={(e) => {
            setFeedback(e.target.value);
            setSaved(false);
          }}
        />
      </label>
      <button disabled={locked} className="btn-primary">
        {saved ? t("Guardado", "Saved") : t("Guardar", "Save")}
      </button>
    </form>
  );
}
function Activity({
  evaluation,
  locked,
}: {
  evaluation: Evaluation;
  locked: boolean;
}) {
  const t = useTranslation();
  const user = useAuthStore((s) => s.user)!;
  const { entries, addEntry } = useCampusStore();
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [replyTo, setReplyTo] = useState<string | undefined>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);
  const teacher = user.role !== "STUDENT";
  const forum = evaluation.kind === "FORUM";
  const quiz = evaluation.kind === "QUIZ";
  const fileActivity = !forum && !quiz;
  const all = entries.filter((e) => e.evaluationId === evaluation.id);
  const visible =
    teacher || forum ? all : all.filter((e) => e.userId === user.id);
  const own = all.find((e) => e.userId === user.id);
  const questions = evaluation.questions || [];
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess(false);
    setBusy(true);
    try {
      if (fileActivity && !file) throw new Error("FILE_REQUIRED");
      if (
        file &&
        (!/\.(pdf|doc|docx)$/i.test(file.name) || file.size > 2 * 1024 * 1024)
      )
        throw new Error("FILE_INVALID");
      if (quiz && questions.some((_, i) => answers[i] === undefined))
        throw new Error("ANSWERS_REQUIRED");
      addEntry({
        evaluationId: evaluation.id,
        courseCode: evaluation.courseCode,
        week: evaluation.week,
        kind: evaluation.kind,
        text: text.trim(),
        fileName: file?.name,
        fileData: file ? await fileData(file) : undefined,
        parentId: replyTo,
        answers: quiz ? questions.map((_, i) => answers[i]) : undefined,
      });
      setText("");
      setFile(null);
      setReplyTo(undefined);
      setSuccess(true);
    } catch (e) {
      setError(
        e instanceof Error && e.message === "FILE_INVALID"
          ? t(
              "Selecciona Word o PDF, máximo 2 MB.",
              "Choose Word or PDF, maximum 2 MB.",
            )
          : e instanceof Error && e.message === "FILE_REQUIRED"
            ? t(
                "Selecciona un archivo para entregar.",
                "Select a file to submit.",
              )
            : t(
                "No se pudo guardar. Revisa tus respuestas y el espacio disponible del navegador.",
                "Could not save. Check your answers and available browser storage.",
              ),
      );
    } finally {
      setBusy(false);
    }
  }
  const icon = forum ? (
    <MessageSquare size={20} />
  ) : quiz ? (
    <ClipboardCheck size={20} />
  ) : (
    <FileText size={20} />
  );
  return (
    <section className="panel space-y-4">
      <header className="flex items-center justify-between gap-3">
        <h3 className="font-serif font-bold text-lg text-utla-navy flex items-center gap-2">
          {icon}
          {evaluation.title}
        </h3>
        <span className="text-xs text-slate-500 whitespace-nowrap">
          {evaluation.maxPoints} {t("puntos", "points")}
        </span>
      </header>
      <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
        {evaluation.instructions}
      </p>
      {quiz &&
        !teacher &&
        questions.map((q, i) => (
          <fieldset
            key={i}
            disabled={locked || own?.score !== undefined}
            className="border rounded-xl p-4"
          >
            <legend className="text-sm font-semibold px-1">
              {i + 1}. {q.prompt}
            </legend>
            <div className="space-y-2">
              {q.options.map((option, j) => (
                <label key={j} className="text-sm flex items-center gap-2">
                  <input
                    type="radio"
                    required
                    name={evaluation.id + "-" + i}
                    checked={(own?.answers?.[i] ?? answers[i]) === j}
                    onChange={() => setAnswers((a) => ({ ...a, [i]: j }))}
                  />
                  {option}
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      {quiz && teacher && (
        <p className="text-xs text-slate-500">
          {t(
            "Calificación automática de las respuestas del cuestionario.",
            "Quiz answers are graded automatically.",
          )}
        </p>
      )}
      {visible.length > 0 && (
        <div className="space-y-3">
          {visible.map((entry) => (
            <article
              key={entry.id}
              className={`p-4 rounded-xl border ${entry.parentId ? "ml-4 bg-white" : "bg-slate-50"}`}
            >
              <div className="flex flex-wrap justify-between gap-2 text-xs">
                <strong>{entry.studentName}</strong>
                <time className="text-slate-500">
                  {new Date(entry.date).toLocaleString()}
                </time>
              </div>
              {entry.parentId && (
                <p className="text-[11px] text-slate-500 mt-1">
                  {t("En respuesta a", "Replying to")}{" "}
                  {all.find((e) => e.id === entry.parentId)?.studentName}
                </p>
              )}
              <p className="text-sm mt-2 whitespace-pre-wrap break-words">
                {entry.text}
              </p>
              {entry.fileData && (
                <a
                  href={entry.fileData}
                  download={entry.fileName}
                  className="text-xs inline-flex gap-1 items-center underline mt-2"
                >
                  <Download size={14} />
                  {entry.fileName}
                </a>
              )}
              {entry.score !== undefined && (
                <p className="text-xs font-semibold text-emerald-700 mt-3">
                  {t("Calificación", "Score")}: {entry.score.toFixed(2)} /{" "}
                  {evaluation.maxPoints}
                </p>
              )}
              {entry.feedback && (
                <p className="text-sm text-slate-600 mt-2">
                  {t("Retroalimentación", "Feedback")}: {entry.feedback}
                </p>
              )}
              {forum && !teacher && !locked && entry.userId !== user.id && (
                <button
                  type="button"
                  className="text-xs underline mt-2"
                  onClick={() => setReplyTo(entry.id)}
                >
                  {t("Responder", "Reply")}
                </button>
              )}
              {teacher && !quiz && (
                <EntryGrade
                  key={entry.id}
                  entry={entry}
                  max={evaluation.maxPoints}
                  locked={locked}
                />
              )}
            </article>
          ))}
        </div>
      )}
      {!teacher && !locked && !(quiz && own?.score !== undefined) && (
        <form onSubmit={submit} className="space-y-3 border-t pt-4">
          {replyTo && (
            <p className="text-xs text-utla-navy">
              {t("Respondiendo a", "Replying to")}{" "}
              {all.find((e) => e.id === replyTo)?.studentName}{" "}
              <button
                type="button"
                className="underline ml-2"
                onClick={() => setReplyTo(undefined)}
              >
                {t("Cancelar", "Cancel")}
              </button>
            </p>
          )}
          {!quiz && (
            <label className="field-label">
              {forum
                ? t("Tu participación", "Your contribution")
                : t("Comentario para el docente", "Comment for your teacher")}
              <textarea
                className="field"
                required={forum}
                rows={3}
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
            </label>
          )}
          {fileActivity && (
            <label className="field-label">
              {t(
                "Archivo Word o PDF (máximo 2 MB en esta vista previa)",
                "Word or PDF file (maximum 2 MB in this preview)",
              )}
              <input
                className="field"
                type="file"
                accept=".pdf,.doc,.docx"
                required
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
            </label>
          )}
          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}
          <button
            className="btn-primary"
            disabled={busy || (quiz && !questions.length)}
          >
            <Send size={14} />
            {busy
              ? t("Guardando…", "Saving…")
              : quiz
                ? t("Enviar respuestas", "Submit answers")
                : forum
                  ? t("Publicar participación", "Post contribution")
                  : t("Entregar actividad", "Submit activity")}
          </button>
        </form>
      )}
      {success && (
        <p role="status" className="text-xs text-emerald-700">
          {t("Guardado en esta vista previa.", "Saved in this preview.")}
        </p>
      )}
      {!visible.length && teacher && (
        <p className="text-sm text-slate-500">
          {t(
            "Aún no hay entregas para revisar.",
            "No submissions to review yet.",
          )}
        </p>
      )}
    </section>
  );
}
export function WeeklyClassroom() {
  const t = useTranslation();
  const { courseCode } = useParams();
  const user = useAuthStore((s) => s.user);
  const { courses, enrollments, evaluations, finalReports } = useCampusStore();
  const [searchParams] = useSearchParams();
  const [week, setWeek] = useState(() => {
    const requested = Number(searchParams.get('week') ?? 1);
    const weeks = courses.find(c => c.code === courseCode)?.weeks ?? 6;
    return Number.isInteger(requested) && requested >= 0 && requested <= weeks ? requested : 1;
  });
  const course = courses.find((c) => c.code === courseCode);
  const teacher = user?.role !== "STUDENT";
  if (
    !course ||
    !user ||
    (teacher && !teacherCanAccess(course, user)) ||
    (!teacher &&
      !enrollments.some(
        (e) => e.userId === user.id && e.courseCode === courseCode,
      ))
  )
    return (
      <section className="panel">
        <h1 className="font-serif text-xl font-bold">
          {t("Clase no disponible", "Class unavailable")}
        </h1>
        <p className="text-sm mt-3">
          {t(
            "Verifica tu inscripción o el periodo de acceso con Administración.",
            "Check enrollment or the access period with Administration.",
          )}
        </p>
      </section>
    );
  const locked = !!finalReports[course.code];
  const list = evaluations.filter(
    (e) => e.courseCode === course.code && e.week === week,
  );
  return (
    <div className="space-y-5">
      <header className="panel">
        <div className="flex flex-wrap justify-between gap-4">
          <div>
            <p className="text-xs font-mono text-utla-gold font-bold">
              {course.code} · {course.cycle}
            </p>
            <h1 className="font-serif text-2xl font-bold text-utla-navy mt-2">
              {course.name}
            </h1>
            <p className="text-sm text-slate-500 mt-2">
              {course.teacherName} · {course.schedule}
            </p>
          </div>
          <Link
            className="btn-secondary self-start"
            to={
              teacher
                ? "/teacher/grades?class=" + course.code
                : "/student/classes"
            }
          >
            {teacher
              ? t("Calificaciones y asistencia", "Grades and attendance")
              : t("Mis clases", "My classes")}
          </Link>
        </div>
        <p className="text-xs text-slate-500 mt-4">
          {t(
            "Todas las semanas están disponibles durante tu inscripción.",
            "All weeks are available while you are enrolled.",
          )}
        </p>
      </header>
      {locked && (
        <p className="p-4 rounded-xl bg-amber-50 text-amber-900 text-sm border border-amber-200">
          {t(
            "Acta finalizada. Las actividades y calificaciones están disponibles solo para consulta.",
            "Report finalized. Activities and grades are read-only.",
          )}
        </p>
      )}
      <div className="grid lg:grid-cols-[210px_1fr] gap-5">
        <nav
          aria-label={t("Semanas del curso", "Course weeks")}
          className="panel self-start flex lg:flex-col gap-2 overflow-x-auto"
        >
          {Array.from({ length: course.weeks }, (_, i) => i + 1).map((n) => (
            <button
              type="button"
              aria-current={week === n ? "page" : undefined}
              key={n}
              onClick={() => setWeek(n)}
              className={`flex-shrink-0 text-left px-3 py-3 rounded-lg text-sm flex items-center gap-2 ${week === n ? "bg-utla-navy text-white" : "hover:bg-slate-100"}`}
            >
              <BookOpen size={16} />
              {t("Semana", "Week")} {n}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setWeek(0)}
            className={`flex-shrink-0 text-left p-3 rounded-lg text-sm ${week === 0 ? "bg-utla-navy text-white" : "hover:bg-slate-100"}`}
          >
            {t("Actividades finales", "Final activities")}
          </button>
        </nav>
        <div className="space-y-5 min-w-0">
          <h2 className="font-serif text-2xl text-utla-navy font-bold">
            {week
              ? t("Semana", "Week") + " " + week
              : t("Actividades finales", "Final activities")}
          </h2>
          {list.map((e) => (
            <Activity key={e.id} evaluation={e} locked={locked} />
          ))}
          {!list.length && (
            <p className="panel text-sm text-slate-500">
              {t(
                "Administración aún no ha publicado actividades para esta sección.",
                "Administration has not published activities for this section yet.",
              )}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
