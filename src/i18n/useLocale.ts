import { create } from "zustand";
type Locale = "es" | "en";
const stored = localStorage.getItem("utla_locale");
export const useLocale = create<{
  locale: Locale;
  setLocale: (locale: Locale) => void;
}>((set) => ({
  locale: stored === "en" ? "en" : "es",
  setLocale: (locale) => {
    localStorage.setItem("utla_locale", locale);
    document.documentElement.lang = locale;
    set({ locale });
  },
}));
document.documentElement.lang = useLocale.getState().locale;
export const useTranslation = () => {
  const locale = useLocale((s) => s.locale);
  return (es: string, en: string) => (locale === "es" ? es : en);
};
