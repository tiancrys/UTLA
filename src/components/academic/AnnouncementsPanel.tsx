import { useState } from "react";
import { Megaphone, Plus, X } from "lucide-react";
import {
  useCampusStore,
  visibleNotices,
  teacherCanAccess,
  type Sender,
  type Notice,
} from "../../store/useCampusStore";
import { useAuthStore } from "../../store/useAuthStore";
import { useTranslation } from "../../i18n/useLocale";
export function AnnouncementsPanel({
  expanded = false,
}: {
  expanded?: boolean;
}) {
  const t = useTranslation();
  const user = useAuthStore((s) => s.user);
  const { notices, enrollments, courses, publishNotice } = useCampusStore();
  const [open, setOpen] = useState(false);
  const [all, setAll] = useState(expanded);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [sender, setSender] = useState<Sender>("Administración");
  const [audience, setAudience] = useState<Notice["audience"]>("ALL");
  const [selected, setSelected] = useState<string[]>([]);
  const [success, setSuccess] = useState(false);
  const teacher = user?.role === "TEACHER";
  const available = courses.filter((c) => teacherCanAccess(c, user));
  const visible = visibleNotices(notices, enrollments, user);
  const list = all ? visible : visible.slice(0, 3);
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (
      !title.trim() ||
      !description.trim() ||
      ((teacher || audience === "COURSE") && !selected.length)
    )
      return;
    publishNotice({
      title: title.trim(),
      description: description.trim(),
      sender: teacher ? "Maestro/a" : sender,
      audience: teacher ? "COURSE" : audience,
      courseCodes: teacher || audience === "COURSE" ? selected : [],
    });
    setTitle("");
    setDescription("");
    setOpen(false);
    setSuccess(true);
  }
  return (
    <section className="panel space-y-4">
      <div className="flex flex-wrap justify-between items-center gap-3 border-b pb-3">
        <h2 className="text-sm font-bold text-utla-navy inline-flex gap-2 items-center">
          <Megaphone size={18} />
          {t("ANUNCIOS IMPORTANTES", "IMPORTANT ANNOUNCEMENTS")}
        </h2>
        <div className="flex gap-3 items-center">
          {user?.role !== "STUDENT" && (
            <button
              type="button"
              onClick={() => {
                setOpen(true);
                setSelected(teacher ? available.map((c) => c.code) : []);
              }}
              className="text-xs font-semibold inline-flex items-center gap-1"
            >
              <Plus size={14} />
              {t("Nuevo anuncio", "New announcement")}
            </button>
          )}
          <button
            className="text-xs underline"
            type="button"
            onClick={() => setAll(!all)}
          >
            {all ? t("Ver menos", "Show less") : t("Ver todos", "View all")}
          </button>
        </div>
      </div>
      {success && (
        <p role="status" className="text-xs text-emerald-700">
          {t(
            "Anuncio guardado para la audiencia seleccionada en esta vista previa.",
            "Announcement saved for the selected audience in this preview.",
          )}
        </p>
      )}
      <div className="space-y-3">
        {list.length ? (
          list.map((n) => (
            <article
              key={n.id}
              className="p-4 rounded-xl bg-slate-50 border border-slate-100"
            >
              <div className="flex flex-wrap justify-between gap-2 text-[11px] mb-2">
                <span className="text-utla-navy bg-amber-100 rounded px-2 py-1 font-semibold">
                  {n.sender} · {n.author}
                </span>
                <time className="text-slate-500">
                  {n.date.includes("T")
                    ? new Date(n.date).toLocaleDateString()
                    : n.date}
                </time>
              </div>
              <h3 className="text-sm font-bold">{n.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed mt-1 whitespace-pre-wrap break-words">
                {n.description}
              </p>
              {n.courseCodes.length > 0 && (
                <p className="text-[11px] text-slate-500 mt-2">
                  {n.courseCodes.join(" · ")}
                </p>
              )}
            </article>
          ))
        ) : (
          <p className="text-sm text-slate-500">
            {t(
              "Todavía no hay anuncios para tu perfil.",
              "No announcements for your profile yet.",
            )}
          </p>
        )}
      </div>
      {open && (
        <div
          className="fixed inset-0 bg-black/60 z-50 p-4 flex items-center justify-center"
          onClick={() => setOpen(false)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="notice-title"
            className="bg-white rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto text-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center">
              <h2
                id="notice-title"
                className="font-serif text-xl font-bold text-utla-navy"
              >
                {t("Publicar anuncio", "Publish announcement")}
              </h2>
              <button
                autoFocus
                type="button"
                aria-label={t("Cerrar", "Close")}
                onClick={() => setOpen(false)}
              >
                <X size={20} />
              </button>
            </div>
            <form className="space-y-4 mt-5" onSubmit={submit}>
              <label className="field-label">
                {t("Título", "Title")}
                <input
                  className="field"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </label>
              <label className="field-label">
                {t("Mensaje", "Message")}
                <textarea
                  className="field"
                  required
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </label>
              {!teacher && (
                <div className="grid sm:grid-cols-2 gap-4">
                  <label className="field-label">
                    {t("Remitente", "Sender")}
                    <select
                      className="field"
                      value={sender}
                      onChange={(e) => setSender(e.target.value as Sender)}
                    >
                      {["Administración", "Finanzas", "Admin Sys"].map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </label>
                  <label className="field-label">
                    {t("Audiencia", "Audience")}
                    <select
                      className="field"
                      value={audience}
                      onChange={(e) =>
                        setAudience(e.target.value as Notice["audience"])
                      }
                    >
                      <option value="ALL">
                        {t("Toda la comunidad", "Everyone")}
                      </option>
                      <option value="STUDENT">
                        {t("Estudiantes", "Students")}
                      </option>
                      <option value="TEACHER">
                        {t("Maestros", "Teachers")}
                      </option>
                      <option value="ADMIN">
                        {t("Administración", "Administration")}
                      </option>
                      <option value="COURSE">
                        {t("Curso específico", "Specific course")}
                      </option>
                    </select>
                  </label>
                </div>
              )}
              {(teacher || audience === "COURSE") && (
                <fieldset className="space-y-2">
                  <legend className="text-xs font-semibold mb-2">
                    {t("Cursos destinatarios", "Recipient courses")}
                  </legend>
                  {teacher && (
                    <button
                      type="button"
                      className="text-xs underline mb-2"
                      onClick={() => setSelected(available.map((c) => c.code))}
                    >
                      {t(
                        "Seleccionar todas mis clases",
                        "Select all my classes",
                      )}
                    </button>
                  )}
                  {available.map((c) => (
                    <label
                      key={c.code}
                      className="flex items-center gap-2 text-xs"
                    >
                      <input
                        type="checkbox"
                        checked={selected.includes(c.code)}
                        onChange={(e) =>
                          setSelected(
                            e.target.checked
                              ? [...selected, c.code]
                              : selected.filter((code) => code !== c.code),
                          )
                        }
                      />
                      {c.code} · {c.name}
                    </label>
                  ))}
                </fieldset>
              )}
              <div className="flex justify-end gap-2">
                <button
                  className="btn-secondary"
                  type="button"
                  onClick={() => setOpen(false)}
                >
                  {t("Cancelar", "Cancel")}
                </button>
                <button
                  className="btn-primary"
                  disabled={
                    (teacher || audience === "COURSE") && !selected.length
                  }
                >
                  {t("Publicar", "Publish")}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </section>
  );
}
