import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, GraduationCap } from "lucide-react";
import { UtlaLogo } from "../../components/common/UtlaLogo";
import { useTranslation } from "../../i18n/useLocale";
import fondoUtla from "../../assets/fondo utla.jpg";
export function PortalSelector() {
  const t = useTranslation();
  return (
    <div className="max-w-6xl w-full overflow-hidden rounded-3xl border border-white/15 shadow-2xl">
      <div className="grid lg:grid-cols-5">
        <section
          className="relative lg:col-span-3 p-8 sm:p-14 overflow-hidden bg-cover bg-center bg-utla-navy"
          style={{
            backgroundImage: `linear-gradient(180deg, rgba(8, 22, 45, 0.3) 0%, rgba(8, 22, 45, 0.75) 55%, rgba(8, 22, 45, 0.95) 100%), url("${fondoUtla}")`,
          }}
        >
          <div className="relative">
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
          </div>
        </section>
      </div>
    </div>
  );
}
