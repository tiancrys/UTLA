import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Check,
  CheckCircle2,
  Pencil,
  ArrowRight,
  ArrowLeft,
  Info,
} from "lucide-react";
import { UtlaLogo } from "../../components/common/UtlaLogo";
import { useTranslation } from "../../i18n/useLocale";
import { GEOGRAPHY } from "../../lib/geography";
import { createDemoAccount } from "../../lib/demoAccounts";
import { useAuthStore } from "../../store/useAuthStore";
import { useCampusStore } from "../../store/useCampusStore";
import type { User } from "../../types/user";
const initial = {
  firstName: "",
  middleName: "",
  lastName: "",
  email: "",
  password: "",
  confirmPassword: "",
  gender: "",
  birthDate: "",
  educationLevel: "",
  country: "",
  region: "",
  city: "",
  postalCode: "",
  address: "",
  phone: "",
  mobilePhone: "",
  churchName: "",
  churchAddress: "",
  churchCityZip: "",
  pastorName: "",
  ministerialRole: "",
  testimonialEssay: "",
  referralSource: "",
  payNow: true,
};
type Form = typeof initial;
export function Register() {
  const t = useTranslation();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [data, setData] = useState(initial);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState<User | null>(null);
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [confirmTouched, setConfirmTouched] = useState(false);
  const passwordError =
    passwordTouched && !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(data.password)
      ? t(
          "La contraseña necesita al menos 8 caracteres, una mayúscula, una minúscula y un número.",
          "Password needs at least 8 characters, uppercase, lowercase and a number.",
        )
      : confirmTouched && data.password !== data.confirmPassword
        ? t("Las contraseñas no coinciden.", "Passwords do not match.")
        : "";
  const update = <K extends keyof Form>(key: K, value: Form[K]) => {
    setData((d) => ({ ...d, [key]: value }));
    if (key === "password" || key === "confirmPassword") setError("");
  };
  const go = (n: number) => {
    setStep(n);
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const field = (
    key: keyof Form,
    label: string,
    type = "text",
    required = false,
  ) => (
    <label className="field-label" key={key}>
      {label}
      {required ? " *" : ""}
      {key === "password" && (
        <span
          className="inline-flex ml-1"
          title={t(
            "Mínimo 8 caracteres, con mayúscula, minúscula y número. Ejemplo: MiClave2026!",
            "At least 8 characters with uppercase, lowercase and a number. Example: MyPassword2026!",
          )}
        >
          <Info size={13} />
        </span>
      )}
      <input
        className="field"
        type={type}
        required={required}
        onInput={
          type === "date"
            ? (e) => update(key, e.currentTarget.value as never)
            : undefined
        }
        autoComplete={
          key === "password" || key === "confirmPassword"
            ? "new-password"
            : undefined
        }
        value={String(data[key])}
        onChange={(e) => update(key, e.target.value as never)}
        onBlur={() => {
          if (key === "password") setPasswordTouched(true);
          if (key === "confirmPassword") setConfirmTouched(true);
        }}
        aria-invalid={
          (key === "password" || key === "confirmPassword") && passwordError
            ? true
            : undefined
        }
        aria-describedby={
          key === "password" || key === "confirmPassword"
            ? `password-help${passwordError ? " password-error" : ""}`
            : undefined
        }
      />
    </label>
  );
  const locationField = (
    key: "country" | "region" | "city" | "postalCode",
    label: string,
    options: string[],
    reset: Partial<Form>,
  ) => {
    const other = data[key] !== "" && !options.includes(data[key]);
    return (
      <div>
        <label className="field-label">
          {label} *
          <select
            className="field"
            required
            value={other ? "__other" : data[key]}
            onChange={(e) =>
              setData((d) => ({
                ...d,
                ...reset,
                [key]: e.target.value === "__other" ? " " : e.target.value,
              }))
            }
          >
            <option value="">{t("Seleccionar…", "Select…")}</option>
            {options.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
            <option value="__other">
              {t("Otro / no aparece", "Other / not listed")}
            </option>
          </select>
        </label>
        {other && (
          <label className="field-label mt-2">
            {t("Especificar", "Specify")} {label.toLowerCase()}
            <input
              className="field"
              required
              value={data[key]}
              onChange={(e) => update(key, e.target.value)}
            />
          </label>
        )}
      </div>
    );
  };
  async function next(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (step === 1) {
      setPasswordTouched(true);
      setConfirmTouched(true);
      if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(data.password)) {
        setError(
          t(
            "La contraseña necesita al menos 8 caracteres, una mayúscula, una minúscula y un número.",
            "Password needs at least 8 characters, uppercase, lowercase and a number.",
          ),
        );
        return;
      }
      if (data.password !== data.confirmPassword) {
        setError(t("Las contraseñas no coinciden.", "Passwords do not match."));
        return;
      }
      if (
        ![data.country, data.region, data.city, data.postalCode].every((v) =>
          v.trim(),
        )
      ) {
        setError(t("Completa tu ubicación.", "Complete your location."));
        return;
      }
      go(2);
    } else if (step === 2) go(3);
    else {
      setBusy(true);
      try {
        const user = await createDemoAccount(
          {
            name: [data.firstName, data.middleName, data.lastName]
              .filter(Boolean)
              .join(" "),
            email: data.email,
            phone: data.mobilePhone || data.phone,
            program: "Pendiente de inscripción",
          },
          data.password,
        );
        useCampusStore
          .getState()
          .registerProfile(user, {
            ...data,
            password: undefined,
            confirmPassword: undefined,
          });
        setCreated(user);
        setData((d) => ({ ...d, password: "", confirmPassword: "" }));
        go(4);
      } catch (e) {
        setError(
          e instanceof Error && e.message === "EMAIL_EXISTS"
            ? t(
                "Ya existe una cuenta con ese correo.",
                "An account with that email already exists.",
              )
            : t(
                "No se pudo guardar el perfil en este dispositivo.",
                "Could not save the profile on this device.",
              ),
        );
      } finally {
        setBusy(false);
      }
    }
  }
  function enter() {
    if (!created) return;
    useAuthStore.getState().login("STUDENT", created.email, created, false);
    navigate("/student/catalog");
  }
  const section = (
    title: string,
    editStep: number,
    children: React.ReactNode,
  ) => (
    <section className="panel bg-slate-50">
      <div className="flex justify-between items-center mb-4">
        <h2 className="font-bold text-sm text-utla-navy">{title}</h2>
        <button
          type="button"
          onClick={() => go(editStep)}
          className="text-xs underline inline-flex items-center gap-1"
        >
          <Pencil size={13} />
          {t("Editar", "Edit")}
        </button>
      </div>
      {children}
    </section>
  );
  return (
    <div className="w-full max-w-5xl bg-white text-slate-800 rounded-2xl overflow-hidden shadow-2xl">
      <header className="bg-utla-navy text-white p-6 flex flex-wrap gap-5 items-center">
        <UtlaLogo size="md" />
        <div>
          <h1 className="font-serif font-bold text-xl sm:text-2xl">
            {t("Crear Perfil Estudiantil", "Create Student Profile")}
          </h1>
          <p className="text-xs text-slate-300 mt-1">
            {t(
              "Comienza tu formación teológica",
              "Begin your theological education",
            )}
          </p>
        </div>
      </header>
      <ol
        aria-label={t("Progreso del registro", "Registration progress")}
        className="grid grid-cols-4 bg-slate-50 border-b px-3 py-5 gap-2"
      >
        {[
          t("Personal", "Personal"),
          t("Ministerial", "Ministry"),
          t("Revisión", "Review"),
          t("Completado", "Complete"),
        ].map((label, i) => (
          <li
            key={i}
            aria-current={step === i + 1 ? "step" : undefined}
            className="flex flex-col sm:flex-row items-center justify-center gap-2 text-[11px] sm:text-xs"
          >
            <span
              className={`w-7 h-7 rounded-full flex items-center justify-center font-bold ${step > i ? "bg-utla-gold text-utla-navy" : "bg-slate-200 text-slate-500"}`}
            >
              {step > i + 1 ? <Check size={15} /> : i + 1}
            </span>
            <span className={step === i + 1 ? "font-bold" : ""}>{label}</span>
          </li>
        ))}
      </ol>
      <div className="p-5 sm:p-8">
        <form onSubmit={next}>
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-serif font-bold text-utla-navy">
                  {t("Información personal", "Personal information")}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  {t(
                    "Los campos con * son obligatorios.",
                    "Fields marked * are required.",
                  )}
                </p>
              </div>
              <div className="grid sm:grid-cols-3 gap-4">
                {field(
                  "firstName",
                  t("Primer nombre", "First name"),
                  "text",
                  true,
                )}
                {field("middleName", t("Segundo nombre", "Middle name"))}
                {field("lastName", t("Apellido", "Last name"), "text", true)}
              </div>
              <div className="grid sm:grid-cols-3 gap-4">
                {field(
                  "email",
                  t("Correo electrónico", "Email"),
                  "email",
                  true,
                )}
                {field(
                  "password",
                  t("Contraseña", "Password"),
                  "password",
                  true,
                )}
                {field(
                  "confirmPassword",
                  t("Confirmar contraseña", "Confirm password"),
                  "password",
                  true,
                )}
              </div>
              <p id="password-help" className="text-xs text-slate-500">
                {t(
                  "Contraseña: mínimo 8 caracteres, con mayúscula, minúscula y número. Ejemplo: MiClave2026!",
                  "Password: at least 8 characters with uppercase, lowercase and a number. Example: MyPassword2026!",
                )}
              </p>
              {passwordError && (
                <p
                  id="password-error"
                  aria-live="polite"
                  className="p-3 bg-red-50 rounded-lg text-red-700 text-sm"
                >
                  {passwordError}
                </p>
              )}
              <div className="grid sm:grid-cols-3 gap-4">
                {field(
                  "birthDate",
                  t("Fecha de nacimiento", "Date of birth"),
                  "date",
                  true,
                )}
                <label className="field-label">
                  {t("Género", "Gender")}
                  <select
                    className="field"
                    value={data.gender}
                    onChange={(e) => update("gender", e.target.value)}
                  >
                    <option value="">{t("Seleccionar", "Select")}</option>
                    <option>{t("Masculino", "Male")}</option>
                    <option>{t("Femenino", "Female")}</option>
                    <option>
                      {t("Prefiero no indicar", "Prefer not to say")}
                    </option>
                  </select>
                </label>
                {field(
                  "educationLevel",
                  t("Nivel educativo", "Education level"),
                )}
              </div>
              <h2 className="border-t pt-5 font-serif text-lg font-bold text-utla-navy">
                {t("Dirección y contacto", "Address and contact")}
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {locationField(
                  "country",
                  t("País de residencia", "Country of residence"),
                  Object.keys(GEOGRAPHY),
                  { region: "", city: "", postalCode: "" },
                )}
                {locationField(
                  "region",
                  t("Estado / provincia", "State / province"),
                  Object.keys(GEOGRAPHY[data.country] || {}),
                  { city: "", postalCode: "" },
                )}
              </div>
              {field("address", t("Dirección", "Street address"), "text", true)}
              <div className="grid sm:grid-cols-2 gap-4">
                {locationField(
                  "city",
                  t("Ciudad / departamento", "City / district"),
                  Object.keys(GEOGRAPHY[data.country]?.[data.region] || {}),
                  { postalCode: "" },
                )}
                {locationField(
                  "postalCode",
                  t("Código postal", "Postal code"),
                  GEOGRAPHY[data.country]?.[data.region]?.[data.city] || [],
                  {},
                )}
              </div>
              <p className="text-xs text-slate-500">
                {t(
                  "Si tu ubicación no aparece en el listado, elige “Otro” para escribirla.",
                  "If your location is not listed, choose “Other” to enter it.",
                )}
              </p>
              <div className="grid sm:grid-cols-2 gap-4">
                {field("phone", t("Teléfono", "Phone"), "tel")}
                {field(
                  "mobilePhone",
                  t("Celular", "Mobile phone"),
                  "tel",
                  true,
                )}
              </div>
            </div>
          )}
          {step === 2 && (
            <div className="space-y-5">
              <h2 className="font-serif text-lg font-bold text-utla-navy">
                {t("Información ministerial", "Ministry information")}
              </h2>
              {field(
                "churchName",
                t("Nombre de la iglesia", "Church name"),
                "text",
                true,
              )}
              {field(
                "churchAddress",
                t("Dirección de la iglesia", "Church address"),
              )}
              {field(
                "churchCityZip",
                t(
                  "Ciudad y código postal de la iglesia",
                  "Church city and postal code",
                ),
              )}
              <div className="grid sm:grid-cols-2 gap-4 border-t pt-5">
                {field("pastorName", t("Nombre de pastor(a)", "Pastor’s name"))}
                {field(
                  "ministerialRole",
                  t("Función ministerial", "Ministry role"),
                )}
              </div>
              <label className="field-label">
                {t(
                  "Reseña ministerial / testimonio",
                  "Ministry background / testimony",
                )}
                <textarea
                  className="field"
                  rows={5}
                  value={data.testimonialEssay}
                  onChange={(e) => update("testimonialEssay", e.target.value)}
                />
              </label>
              <label className="field-label">
                {t(
                  "¿Cómo te enteraste de UTLA?",
                  "How did you hear about UTLA?",
                )}
                <select
                  className="field"
                  value={data.referralSource}
                  onChange={(e) => update("referralSource", e.target.value)}
                >
                  <option value="">{t("Seleccionar", "Select")}</option>
                  {[
                    "Internet / Social Media",
                    "Radio",
                    "TV",
                    t("Iglesia", "Church"),
                    t("Referencia de alumno", "Student referral"),
                    t("Otro", "Other"),
                  ].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
            </div>
          )}
          {step === 3 && (
            <div className="space-y-5">
              <h2 className="font-serif text-xl font-bold text-utla-navy">
                {t(
                  "Revisa tu perfil antes de confirmar",
                  "Review your profile before confirming",
                )}
              </h2>
              {section(
                t("Información personal", "Personal information"),
                1,
                <dl className="text-sm space-y-2 break-words">
                  <div>
                    <dt className="text-slate-500 text-xs">
                      {t("Nombre", "Name")}
                    </dt>
                    <dd>
                      {[data.firstName, data.middleName, data.lastName].join(
                        " ",
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500 text-xs">
                      {t("Correo electrónico", "Email")}
                    </dt>
                    <dd>{data.email}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500 text-xs">
                      {t("Dirección", "Address")}
                    </dt>
                    <dd>
                      {[
                        data.address,
                        data.city,
                        data.region,
                        data.postalCode,
                        data.country,
                      ].join(", ")}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500 text-xs">
                      {t("Teléfono / celular", "Phone / mobile")}
                    </dt>
                    <dd>
                      {data.phone} {data.mobilePhone}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500 text-xs">
                      {t(
                        "Nacimiento · género · educación",
                        "Birth date · gender · education",
                      )}
                    </dt>
                    <dd>
                      {[data.birthDate, data.gender, data.educationLevel]
                        .filter(Boolean)
                        .join(" · ")}
                    </dd>
                  </div>
                </dl>,
              )}
              {section(
                t("Información ministerial", "Ministry information"),
                2,
                <dl className="text-sm space-y-2">
                  <div>
                    <dt className="text-xs text-slate-500">
                      {t("Iglesia", "Church")}
                    </dt>
                    <dd>{data.churchName}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">
                      {t("Dirección", "Address")}
                    </dt>
                    <dd>
                      {data.churchAddress} {data.churchCityZip}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">
                      {t("Pastor(a) · función", "Pastor · role")}
                    </dt>
                    <dd>
                      {data.pastorName} · {data.ministerialRole}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">
                      {t("Testimonio", "Testimony")}
                    </dt>
                    <dd className="whitespace-pre-wrap break-words">
                      {data.testimonialEssay || "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">
                      {t("Referencia", "Referral")}
                    </dt>
                    <dd>{data.referralSource || "—"}</dd>
                  </div>
                </dl>,
              )}
              <fieldset className="panel">
                <legend className="text-sm font-bold px-2">
                  {t("Registración: $50.00 USD", "Registration: $50.00 USD")}
                </legend>
                <div className="flex flex-wrap gap-5">
                  <label className="text-sm flex items-center gap-2">
                    <input
                      type="radio"
                      name="payment"
                      checked={data.payNow}
                      onChange={() => update("payNow", true)}
                    />
                    {t("Pagar ahora", "Pay now")}
                  </label>
                  <label className="text-sm flex items-center gap-2">
                    <input
                      type="radio"
                      name="payment"
                      checked={!data.payNow}
                      onChange={() => update("payNow", false)}
                    />
                    {t("Pagar después", "Pay later")}
                  </label>
                </div>
                <p className="text-xs text-slate-500 mt-3">
                  {t(
                    "Vista previa: se registrará tu opción para Finanzas. Aquí no se realiza ningún cobro ni se envían correos.",
                    "Preview: your preference will be recorded for Finance. No payment is charged and no email is sent here.",
                  )}
                </p>
              </fieldset>
            </div>
          )}
          {step === 4 && created && (
            <div className="text-center py-7 space-y-5">
              <CheckCircle2 size={52} className="mx-auto text-emerald-600" />
              <h2 className="text-2xl font-serif font-bold text-utla-navy">
                {t("¡Perfil estudiantil creado!", "Student profile created!")}
              </h2>
              <p className="text-sm">
                {t("Tu número estudiantil es", "Your student number is")}
              </p>
              <p className="text-3xl tracking-widest font-mono font-bold text-utla-navy bg-amber-50 border border-amber-200 rounded-xl py-4 max-w-sm mx-auto">
                {created.studentId}
              </p>
              <p className="text-sm text-slate-600">
                {t(
                  "Guárdalo para tus próximos trámites académicos.",
                  "Keep it for your academic records.",
                )}
              </p>
              <div className="p-4 rounded-xl bg-slate-50 text-xs text-slate-600 max-w-xl mx-auto">
                {t(
                  "Tu perfil y la solicitud para Finanzas quedaron guardados en este navegador. La notificación a abtc.utla@gmail.com está pendiente de integrar el servicio de correo.",
                  "Your profile and Finance request are saved in this browser. The notification to abtc.utla@gmail.com is pending email service integration.",
                )}
              </div>
              <button type="button" className="btn-primary" onClick={enter}>
                {t("Registrarse a clase", "Register for a class")}
                <ArrowRight size={16} />
              </button>
              <Link className="block text-xs underline" to="/login">
                {t("Ir a iniciar sesión", "Go to sign in")}
              </Link>
            </div>
          )}
          {error && (
            <p
              role="alert"
              className="mt-4 p-3 bg-red-50 rounded-lg text-red-700 text-sm"
            >
              {error}
            </p>
          )}
          {step < 4 && (
            <div className="mt-7 pt-5 border-t flex justify-between gap-3">
              <button
                type="button"
                onClick={() => (step === 1 ? navigate("/") : go(step - 1))}
                className="btn-secondary"
              >
                <ArrowLeft size={15} />
                {t("Volver", "Back")}
              </button>
              <button type="submit" disabled={busy} className="btn-primary">
                {busy
                  ? t("Guardando…", "Saving…")
                  : step === 3
                    ? t("Confirmar perfil", "Confirm profile")
                    : t("Continuar", "Continue")}
                <ArrowRight size={15} />
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
