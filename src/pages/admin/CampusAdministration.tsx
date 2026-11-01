import { useState } from "react";
import { useLocation } from "react-router-dom";
import { AnnouncementsPanel } from "../../components/academic/AnnouncementsPanel";
import { useCampusStore, type Evaluation } from "../../store/useCampusStore";
import { useTranslation } from "../../i18n/useLocale";
export function CampusAdministration() {
  const t = useTranslation();
  const location = useLocation();
  const section = location.pathname.split("/").pop();
  const {
    catalogDocuments,
    setCatalogDocument,
    courses,
    requests,
    enrollments,
    finalReports,
    updateCourse,
    reopen,
    events,
    addEvent,
    evaluations,
    addEvaluation,
  } = useCampusStore();
  const [catalogFile, setCatalogFile] = useState<File | null>(null);
  const [catalogCycle, setCatalogCycle] = useState(courses[0]?.cycle || "");
  const [code, setCode] = useState("CEB103");
  const [eventTitle, setEventTitle] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [audience, setAudience] = useState<"ALL" | "STUDENT" | "TEACHER">(
    "ALL",
  );
  const [evalTitle, setEvalTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  const [kind, setKind] = useState<Evaluation["kind"]>("READING");
  const [week, setWeek] = useState(1);
  const [points, setPoints] = useState(5);
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState("Verdadero\nFalso");
  const [correct, setCorrect] = useState(0);
  const [message, setMessage] = useState("");
  const kinds: Record<Evaluation["kind"], string> = {
    READING: t("Reporte de lectura", "Reading report"),
    FORUM: t("Foro", "Forum"),
    QUIZ: t("Quiz", "Quiz"),
    FINAL: t("Examen final", "Final exam"),
    ESSAY: t("Ensayo final", "Final essay"),
    EXPERIENCE: t("Experiencia fuera de clase", "Out-of-class experience"),
  };
  return (
    <div className="space-y-6">
      <header className="panel">
        <p className="text-xs font-semibold text-utla-gold">
          UTLA · {t("ADMINISTRACIÓN", "ADMINISTRATION")}
        </p>
        <h1 className="font-serif text-2xl font-bold text-utla-navy mt-2">
          {section === "finances"
            ? t("Solicitudes para Finanzas", "Finance requests")
            : section === "grades"
              ? t("Control de actas finales", "Final report control")
              : section === "enrollments"
                ? t("Inscripciones y perfiles", "Enrollments and profiles")
                : section === "communication"
                  ? t(
                      "Comunicación institucional",
                      "Institutional communication",
                    )
                  : t(
                      "Ciclos, clases y actividades",
                      "Terms, classes and activities",
                    )}
        </h1>
        <p className="text-xs text-slate-500 mt-3">
          {t(
            "Vista previa local para revisión con Rectoría. Los registros se conservan en este navegador.",
            "Local preview for Rector’s review. Records are saved in this browser.",
          )}
        </p>
      </header>
      {message && (
        <p role="status" className="panel text-sm text-emerald-700">
          {message}
        </p>
      )}
      {section === "communication" && <AnnouncementsPanel expanded />}
      {(section === "finances" || section === "enrollments") && (
        <section className="panel space-y-4">
          <h2 className="font-serif text-lg font-bold">
            {t("Perfiles estudiantiles recibidos", "Student profiles received")}
          </h2>
          {!requests.length && (
            <p className="text-sm text-slate-500">
              {t("Aún no hay registros nuevos.", "No new registrations yet.")}
            </p>
          )}
          {requests.map((r) => (
            <details key={r.user.id} className="border rounded-xl p-4">
              <summary className="cursor-pointer font-semibold text-sm">
                {r.user.studentId} · {r.user.name}
              </summary>
              <div className="text-sm space-y-2 mt-4">
                <p>{r.user.email}</p>
                <p>
                  {t("Opción de pago", "Payment preference")}:{" "}
                  <strong>
                    {r.paymentPreference === "NOW"
                      ? t("Pagar ahora", "Pay now")
                      : t("Pagar después", "Pay later")}
                  </strong>{" "}
                  · $50.00 USD
                </p>
                <p className="text-amber-800">
                  {t(
                    "Pendiente de pago. No se ha realizado ningún cobro.",
                    "Payment pending. No payment has been charged.",
                  )}
                </p>
                <p className="text-xs text-slate-500">
                  {t("Confirmación para", "Confirmation for")}{" "}
                  {r.emailRecipient} ·{" "}
                  {t(
                    "Servicio de correo pendiente de integración",
                    "Email service integration pending",
                  )}
                </p>
                <dl className="grid sm:grid-cols-2 gap-3 pt-3 border-t">
                  {Object.entries(r.data)
                    .filter(
                      ([k, v]) =>
                        v !== undefined &&
                        !["password", "confirmPassword", "payNow"].includes(k),
                    )
                    .map(([k, v]) => (
                      <div key={k}>
                        <dt className="text-xs text-slate-500">
                          {(
                            {
                              firstName: "Primer nombre",
                              middleName: "Segundo nombre",
                              lastName: "Apellido",
                              email: "Correo",
                              gender: "Género",
                              birthDate: "Nacimiento",
                              educationLevel: "Educación",
                              country: "País",
                              region: "Estado / provincia",
                              city: "Ciudad",
                              postalCode: "Código postal",
                              address: "Dirección",
                              phone: "Teléfono",
                              mobilePhone: "Celular",
                              churchName: "Iglesia",
                              churchAddress: "Dirección de iglesia",
                              churchCityZip: "Ciudad de iglesia",
                              pastorName: "Pastor(a)",
                              ministerialRole: "Función ministerial",
                              testimonialEssay: "Testimonio",
                              referralSource: "Referencia",
                            } as Record<string, string>
                          )[k] || k}
                        </dt>
                        <dd className="break-words whitespace-pre-wrap">
                          {String(v) || "—"}
                        </dd>
                      </div>
                    ))}
                </dl>
              </div>
            </details>
          ))}
        </section>
      )}
      {section === "enrollments" && (
        <section className="panel">
          <h2 className="font-serif text-lg font-bold mb-4">
            {t("Estudiantes inscritos", "Enrolled students")}
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b">
                  <th className="p-3">{t("Número", "Number")}</th>
                  <th className="p-3">{t("Estudiante", "Student")}</th>
                  <th className="p-3">{t("Curso", "Course")}</th>
                  <th className="p-3">{t("Correo", "Email")}</th>
                </tr>
              </thead>
              <tbody>
                {enrollments.map((e) => (
                  <tr className="border-b" key={e.userId + e.courseCode}>
                    <td className="p-3 font-mono">{e.studentCode}</td>
                    <td className="p-3">{e.studentName}</td>
                    <td className="p-3">{e.courseCode}</td>
                    <td className="p-3">{e.email}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      {section === "grades" && (
        <section className="panel space-y-4">
          <h2 className="font-serif text-lg font-bold">
            {t("Actas por curso", "Course reports")}
          </h2>
          {courses.map((c) => (
            <div
              className="flex flex-wrap gap-3 items-center justify-between border rounded-xl p-4"
              key={c.code}
            >
              <div>
                <h3 className="text-sm font-bold">
                  {c.code} · {c.name}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {finalReports[c.code]
                    ? t("Finalizada el", "Finalized on") +
                      " " +
                      new Date(finalReports[c.code]).toLocaleString()
                    : t("Acta en elaboración", "Report in progress")}
                </p>
              </div>
              {finalReports[c.code] && (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    reopen(c.code);
                    setMessage(
                      t(
                        "Acta reabierta para corrección.",
                        "Report reopened for correction.",
                      ),
                    );
                  }}
                >
                  {t("Reabrir para corrección", "Reopen for correction")}
                </button>
              )}
            </div>
          ))}
        </section>
      )}
      {!["finances", "enrollments", "grades", "communication"].includes(
        section || "",
      ) && (
        <>
          <section className="panel space-y-4">
            <h2 className="font-serif text-lg font-bold">
              {t("Catálogo del ciclo", "Term catalog")}
            </h2>
            <form
              className="border rounded-xl p-4 space-y-3 bg-slate-50"
              onSubmit={async (e) => {
                e.preventDefault();
                if (
                  !catalogFile ||
                  catalogFile.type !== "application/pdf" ||
                  catalogFile.size > 2 * 1024 * 1024
                ) {
                  setMessage(
                    t(
                      "Selecciona un PDF de máximo 2 MB.",
                      "Choose a PDF up to 2 MB.",
                    ),
                  );
                  return;
                }
                try {
                  const data = await new Promise<string>((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onload = () => resolve(String(reader.result));
                    reader.onerror = reject;
                    reader.readAsDataURL(catalogFile);
                  });
                  setCatalogDocument(catalogCycle, catalogFile.name, data);
                  setMessage(
                    t(
                      "Catálogo disponible para los estudiantes.",
                      "Catalog available to students.",
                    ),
                  );
                } catch {
                  setMessage(
                    t(
                      "No se pudo guardar el catálogo.",
                      "Could not save the catalog.",
                    ),
                  );
                }
              }}
            >
              <label className="field-label">
                {t("Ciclo del documento", "Document term")}
                <select
                  className="field"
                  value={catalogCycle}
                  onChange={(e) => setCatalogCycle(e.target.value)}
                >
                  {[...new Set(courses.map((c) => c.cycle))].map((cycle) => (
                    <option key={cycle}>{cycle}</option>
                  ))}
                </select>
              </label>
              <label className="field-label">
                {t("Catálogo PDF (máximo 2 MB)", "PDF catalog (up to 2 MB)")}
                <input
                  className="field"
                  type="file"
                  accept=".pdf,application/pdf"
                  required
                  onChange={(e) => setCatalogFile(e.target.files?.[0] || null)}
                />
              </label>
              <p className="text-xs text-slate-500">
                {t(
                  "Un catálogo por ciclo. Subir otro archivo reemplaza el documento de ese ciclo.",
                  "One catalog per term. Uploading another file replaces the document for that term.",
                )}
              </p>
              {catalogDocuments?.[catalogCycle] && (
                <a
                  className="text-xs underline block"
                  download={catalogDocuments[catalogCycle].name}
                  href={catalogDocuments[catalogCycle].data}
                >
                  {catalogDocuments[catalogCycle].name}
                </a>
              )}
              <button className="btn-primary">
                {t("Guardar catálogo", "Save catalog")}
              </button>
            </form>
            <p className="text-xs text-slate-500">
              {t(
                "Los cambios se muestran en el catálogo del estudiante. El fin del acceso docente se determina por la fecha de cierre.",
                "Changes appear in the student catalog. The closing date determines when teacher access ends.",
              )}
            </p>
            {courses.map((c) => (
              <form
                key={c.code}
                className="border rounded-xl p-4 space-y-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget);
                  updateCourse(c.code, {
                    name: String(f.get("name")).trim(),
                    cycle: String(f.get("cycle")).trim(),
                    startDate: String(f.get("start")),
                    endDate: String(f.get("end")),
                    enrollmentOpen: f.get("open") === "on",
                  });
                  setMessage(
                    t(
                      "Curso actualizado en el catálogo.",
                      "Course updated in the catalog.",
                    ),
                  );
                }}
              >
                <p className="text-xs font-bold font-mono text-utla-gold">
                  {c.code}
                </p>
                <div className="grid sm:grid-cols-2 gap-3">
                  <label className="field-label">
                    {t("Asignatura", "Course")}
                    <input
                      className="field"
                      name="name"
                      defaultValue={c.name}
                      required
                    />
                  </label>
                  <label className="field-label">
                    {t("Ciclo", "Term")}
                    <input
                      className="field"
                      name="cycle"
                      defaultValue={c.cycle}
                      required
                    />
                  </label>
                  <label className="field-label">
                    {t("Fecha de inicio", "Start date")}
                    <input
                      className="field"
                      type="date"
                      name="start"
                      defaultValue={c.startDate}
                      required
                    />
                  </label>
                  <label className="field-label">
                    {t("Cierre de acceso docente", "Teacher access ends")}
                    <input
                      className="field"
                      type="date"
                      name="end"
                      min={c.startDate}
                      defaultValue={c.endDate}
                      required
                    />
                  </label>
                </div>
                <div className="flex flex-wrap gap-4 justify-between items-center">
                  <label className="flex items-center gap-2 text-xs">
                    <input
                      name="open"
                      type="checkbox"
                      defaultChecked={c.enrollmentOpen}
                    />
                    {t("Inscripciones abiertas", "Enrollment open")}
                  </label>
                  <button className="btn-primary">
                    {t("Guardar curso", "Save course")}
                  </button>
                </div>
              </form>
            ))}
          </section>
          <section className="panel">
            <h2 className="font-serif text-lg font-bold">
              {t(
                "Crear evaluación o categoría de actividad",
                "Create evaluation or activity category",
              )}
            </h2>
            <p className="text-xs text-slate-500 mt-2">
              {t(
                "Esta configuración es exclusiva de Administración. Usa semana 0 para las actividades finales.",
                "This configuration is for Administration only. Use week 0 for final activities.",
              )}
            </p>
            <form
              className="space-y-4 mt-5"
              onSubmit={(e) => {
                e.preventDefault();
                const opts = options
                  .split("\n")
                  .map((s) => s.trim())
                  .filter(Boolean);
                if (
                  kind === "QUIZ" &&
                  (!question.trim() ||
                    opts.length < 2 ||
                    correct < 0 ||
                    correct >= opts.length)
                )
                  return;
                addEvaluation({
                  courseCode: code,
                  week,
                  kind,
                  title: evalTitle.trim(),
                  instructions: instructions.trim(),
                  maxPoints: points,
                  ...(kind === "QUIZ"
                    ? {
                        questions: [
                          { prompt: question, options: opts, correct },
                        ],
                      }
                    : {}),
                });
                setEvalTitle("");
                setInstructions("");
                setMessage(
                  t(
                    "Evaluación publicada en el aula.",
                    "Evaluation published in the classroom.",
                  ),
                );
              }}
            >
              <div className="grid sm:grid-cols-2 gap-4">
                <label className="field-label">
                  {t("Curso", "Course")}
                  <select
                    className="field"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                  >
                    {courses.map((c) => (
                      <option value={c.code} key={c.code}>
                        {c.code} · {c.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field-label">
                  {t("Categoría", "Category")}
                  <select
                    className="field"
                    value={kind}
                    onChange={(e) =>
                      setKind(e.target.value as Evaluation["kind"])
                    }
                  >
                    {Object.entries(kinds).map(([k, v]) => (
                      <option value={k} key={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field-label">
                  {t("Semana (0 = finales)", "Week (0 = finals)")}
                  <input
                    className="field"
                    type="number"
                    min={0}
                    max={courses.find((c) => c.code === code)?.weeks || 6}
                    value={week}
                    onChange={(e) => setWeek(Number(e.target.value))}
                    required
                  />
                </label>
                <label className="field-label">
                  {t("Puntos máximos", "Maximum points")}
                  <input
                    className="field"
                    type="number"
                    min={1}
                    max={100}
                    value={points}
                    onChange={(e) => setPoints(Number(e.target.value))}
                    required
                  />
                </label>
              </div>
              <label className="field-label">
                {t("Título", "Title")}
                <input
                  className="field"
                  required
                  value={evalTitle}
                  onChange={(e) => setEvalTitle(e.target.value)}
                />
              </label>
              <label className="field-label">
                {t(
                  "Instrucciones o pregunta del foro",
                  "Instructions or forum prompt",
                )}
                <textarea
                  className="field"
                  required
                  rows={3}
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                />
              </label>
              {kind === "QUIZ" && (
                <fieldset className="border rounded-xl p-4 space-y-3">
                  <legend className="text-sm font-bold">
                    {t(
                      "Pregunta de opción múltiple o verdadero/falso",
                      "Multiple-choice or true/false question",
                    )}
                  </legend>
                  <label className="field-label">
                    {t("Pregunta", "Question")}
                    <input
                      className="field"
                      required
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                    />
                  </label>
                  <label className="field-label">
                    {t("Una respuesta por línea", "One answer per line")}
                    <textarea
                      className="field"
                      rows={3}
                      required
                      value={options}
                      onChange={(e) => {
                        setOptions(e.target.value);
                        setCorrect(0);
                      }}
                    />
                  </label>
                  <label className="field-label">
                    {t("Respuesta correcta", "Correct answer")}
                    <select
                      className="field"
                      value={correct}
                      onChange={(e) => setCorrect(Number(e.target.value))}
                    >
                      {options
                        .split("\n")
                        .filter(Boolean)
                        .map((o, i) => (
                          <option key={i} value={i}>
                            {o}
                          </option>
                        ))}
                    </select>
                  </label>
                </fieldset>
              )}
              <button className="btn-primary">
                {t("Publicar evaluación", "Publish evaluation")}
              </button>
            </form>
            <p className="text-xs text-slate-500 mt-3">
              {evaluations.length}{" "}
              {t(
                "actividades configuradas en el catálogo de demostración",
                "activities configured in the demo catalog",
              )}
            </p>
          </section>
          <section className="panel">
            <h2 className="font-serif text-lg font-bold mb-4">
              {t(
                "Próximas actividades institucionales",
                "Upcoming institutional activities",
              )}
            </h2>
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                addEvent({
                  title: eventTitle,
                  date: eventDate,
                  details: "",
                  audience,
                });
                setEventTitle("");
                setMessage(
                  t(
                    "Actividad publicada para la audiencia seleccionada.",
                    "Activity published for the selected audience.",
                  ),
                );
              }}
            >
              <label className="field-label">
                {t("Actividad", "Activity")}
                <input
                  className="field"
                  required
                  value={eventTitle}
                  onChange={(e) => setEventTitle(e.target.value)}
                />
              </label>
              <div className="grid sm:grid-cols-2 gap-4">
                <label className="field-label">
                  {t("Fecha y hora", "Date and time")}
                  <input
                    className="field"
                    type="datetime-local"
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                  />
                </label>
                <label className="field-label">
                  {t("Audiencia", "Audience")}
                  <select
                    className="field"
                    value={audience}
                    onChange={(e) =>
                      setAudience(e.target.value as typeof audience)
                    }
                  >
                    <option value="ALL">
                      {t("Toda la comunidad", "Everyone")}
                    </option>
                    <option value="STUDENT">
                      {t("Estudiantes", "Students")}
                    </option>
                    <option value="TEACHER">{t("Maestros", "Teachers")}</option>
                  </select>
                </label>
              </div>
              <button className="btn-primary">
                {t("Publicar actividad", "Publish activity")}
              </button>
            </form>
            <ul className="space-y-2 mt-5 text-sm">
              {events.map((event) => (
                <li key={event.id} className="border-t pt-3">
                  {event.title} · {new Date(event.date).toLocaleString()}
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}
