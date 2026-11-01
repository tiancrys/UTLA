import { Languages } from "lucide-react";
import { useLocale } from "../../i18n/useLocale";
export function LanguageSelector() {
  const { locale, setLocale } = useLocale();
  return (
    <label className="inline-flex items-center gap-2 text-xs font-semibold">
      <Languages size={16} aria-hidden="true" />
      <span className="sr-only">Idioma / Language</span>
      <select
        aria-label="Idioma / Language"
        value={locale}
        onChange={(e) => setLocale(e.target.value as "es" | "en")}
        className="rounded-lg border border-slate-400 bg-white px-2 py-2 text-utla-navy"
      >
        <option value="es">Español</option>
        <option value="en">English</option>
      </select>
    </label>
  );
}
