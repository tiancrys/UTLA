import { useCampusStore } from "../../store/useCampusStore";
import { useAuthStore } from "../../store/useAuthStore";
import { useTranslation } from "../../i18n/useLocale";
export function CampusEvents() {
  const t = useTranslation();
  const role = useAuthStore((s) => s.role);
  const events = useCampusStore((s) => s.events).filter(
    (e) => e.audience === "ALL" || e.audience === role,
  );
  return events.length ? (
    <section className="panel">
      <h2 className="font-bold text-sm text-utla-navy mb-4">
        {t("Actividades de Administración", "Activities from Administration")}
      </h2>
      <ul className="space-y-3">
        {events.map((e) => (
          <li key={e.id} className="text-sm border-t pt-3">
            <strong>{e.title}</strong>
            <p className="text-xs text-slate-500 mt-1">
              {new Date(e.date).toLocaleString()}
            </p>
          </li>
        ))}
      </ul>
    </section>
  ) : null;
}
