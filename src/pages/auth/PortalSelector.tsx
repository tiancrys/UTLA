import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, BookOpen, GraduationCap, Globe } from "lucide-react";
import { UtlaLogo } from "../../components/common/UtlaLogo";
import { useTranslation } from "../../i18n/useLocale";
export function PortalSelector() {
  const t = useTranslation();
  const [params, setParams] = useSearchParams();
  const abtc = params.get("institution") === "abtc";
  return (
    <div className="max-w-6xl w-full overflow-hidden rounded-3xl border border-white/15 shadow-2xl">
      <div className="grid lg:grid-cols-5">
        <section className="relative lg:col-span-3 p-8 sm:p-14 overflow-hidden bg-[radial-gradient(ellipse_at_top_left,_#355477_0%,_#142949_45%,_#08162d_90%)]">
          <div className="absolute -right-20 -top-24 w-96 h-96 border-[45px] border-utla-gold/10 rounded-full" />
          <div className="absolute -left-32 -bottom-40 w-96 h-96 border-[1px] border-utla-gold/30 rounded-full" />
          <div className="relative">
            <span className="inline-flex gap-2 items-center rounded-full bg-white/10 px-4 py-2 text-xs tracking-widest text-amber-200">
              <Globe size={14} />
              {abtc ? "MYABTC.ORG" : "MYUTLA.ORG"}
            </span>
            <div className="my-10">
              <UtlaLogo size="hero" showText={false} />
            </div>
            <p className="text-xs tracking-[.25em] uppercase text-utla-gold font-semibold">
              {t("Fe · Conocimiento · Servicio", "Faith · Knowledge · Service")}
            </p>
            <h1 className="mt-4 text-3xl sm:text-5xl font-serif font-bold leading-tight">
              {t(
                "Tu formación. Tu llamado. Tu comunidad.",
                "Your education. Your calling. Your community.",
              )}
            </h1>
            <p className="mt-5 text-sm text-slate-300 leading-relaxed max-w-md">
              {t(
                "Un espacio para aprender, crecer y prepararte para servir. Bienvenido a tu comunidad académica.",
                "A place to learn, grow and prepare to serve. Welcome to your academic community.",
              )}
            </p>
          </div>
        </section>
        <section className="lg:col-span-2 bg-white text-slate-800 p-8 sm:p-12 flex flex-col justify-center">
          <GraduationCap className="text-utla-gold mb-5" size={36} />
          <p className="text-xs text-slate-500 uppercase tracking-widest">
            {t("Portal académico", "Academic portal")}
          </p>
          <h2 className="font-serif text-3xl font-bold text-utla-navy mt-2">
            {t("Bienvenido a tu portal", "Welcome to your portal")}
          </h2>
          <p className="text-sm text-slate-500 mt-4 leading-relaxed">
            {t(
              "Ingresa con tu correo institucional. Tu cuenta te llevará al espacio que te corresponde.",
              "Sign in with your institutional email. Your account will take you to your workspace.",
            )}
          </p>
          <Link to="/login" className="btn-primary mt-8">
            {t("Iniciar sesión", "Sign in")}
            <ArrowRight size={16} />
          </Link>
          <Link to="/register" className="btn-secondary mt-3">
            <BookOpen size={16} />
            {t("Crear Perfil Estudiantil", "Create Student Profile")}
          </Link>
          <div className="mt-8 pt-6 border-t text-xs">
            <a
              className="text-utla-navy underline"
              href="mailto:myutlasoporte@utla.org"
            >
              {t("¿Necesitas ayuda?", "Need help?")}
            </a>
            <div className="flex gap-4 mt-5">
              <button
                type="button"
                className={!abtc ? "font-bold underline" : "text-slate-500"}
                onClick={() => setParams({ institution: "utla" })}
              >
                MYUTLA
              </button>
              <button
                type="button"
                className={abtc ? "font-bold underline" : "text-slate-500"}
                onClick={() => setParams({ institution: "abtc" })}
              >
                MYABTC
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
