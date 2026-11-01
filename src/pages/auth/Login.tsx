import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, LockKeyhole, ArrowRight } from "lucide-react";
import {
  authenticate,
  DEMO_ACCOUNTS,
  DEMO_PASSWORD,
} from "../../lib/demoAccounts";
import { useAuthStore } from "../../store/useAuthStore";
import { useTranslation } from "../../i18n/useLocale";
export function Login() {
  const t = useTranslation();
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const user = await authenticate(email, password);
      if (!user) {
        setError(
          t("Correo o contraseña incorrectos.", "Incorrect email or password."),
        );
        return;
      }
      login(user.role, user.email, user, remember);
      navigate("/" + user.role.toLowerCase(), { replace: true });
    } catch {
      setError(
        t(
          "No se pudo iniciar sesión. Intenta nuevamente.",
          "Could not sign in. Please try again.",
        ),
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-7 sm:p-10 text-slate-800">
      <LockKeyhole className="text-utla-gold" size={32} />
      <h1 className="text-3xl font-serif font-bold text-utla-navy mt-4">
        {t("Iniciar sesión", "Sign in")}
      </h1>
      <p className="text-sm text-slate-500 mt-2 mb-7">
        {t(
          "Bienvenido de nuevo a tu comunidad académica.",
          "Welcome back to your academic community.",
        )}
      </p>
      <form onSubmit={submit} className="space-y-5">
        <label className="field-label">
          {t("Correo electrónico", "Email")}
          <input
            className="field"
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label className="field-label">
          {t("Contraseña", "Password")}
          <span className="relative block">
            <input
              className="field pr-12"
              type={show ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              aria-label={t(
                "Mostrar u ocultar contraseña",
                "Show or hide password",
              )}
              onClick={() => setShow(!show)}
              className="absolute right-3 top-3"
            >
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </span>
        </label>
        <label className="flex items-center gap-2 text-xs">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
          />
          {t("Recordar mi sesión", "Remember me")}
        </label>
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        <button disabled={busy} className="btn-primary w-full">
          {busy
            ? t("Ingresando…", "Signing in…")
            : t("Ingresar al portal", "Sign in to portal")}
          <ArrowRight size={16} />
        </button>
      </form>
      <div className="text-center text-xs space-y-4 mt-6">
        <a
          className="underline block"
          href="mailto:myutlasoporte@utla.org?subject=Soporte%20de%20acceso%20UTLA"
        >
          {t("¿Necesitas ayuda?", "Need help?")}
        </a>
        <Link className="underline block font-semibold" to="/register">
          {t("Crear Perfil Estudiantil", "Create Student Profile")}
        </Link>
        <Link to="/" className="block text-slate-500">
          {t("Volver al inicio", "Back to home")}
        </Link>
      </div>
      <details className="mt-7 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs">
        <summary className="cursor-pointer font-semibold text-amber-900">
          {t("Cuentas de demostración", "Demo accounts")}
        </summary>
        <p className="my-3 text-slate-600">
          {t(
            "Vista previa local. Utiliza datos ficticios. Contraseña de las tres cuentas:",
            "Local preview. Use fictional data. Password for all three accounts:",
          )}{" "}
          <code>{DEMO_PASSWORD}</code>
        </p>
        {DEMO_ACCOUNTS.map((a) => (
          <button
            type="button"
            key={a.id}
            onClick={() => {
              setEmail(a.email);
              setPassword(DEMO_PASSWORD);
              setError("");
            }}
            className="block text-left underline py-1 break-all"
          >
            {a.email}
          </button>
        ))}
      </details>
    </div>
  );
}
