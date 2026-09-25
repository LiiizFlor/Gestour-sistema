import { FormEvent, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Compass, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { ApiError } from "../../api/client";
import quebradaImg from "../../assets/quebrada.jpg";

export function LoginPage() {
  const { usuario, isLoading, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isLoading && usuario) {
    return <Navigate to="/panel" replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await login(email, password);
      navigate("/panel");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "No se pudo iniciar sesión");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden lg:block">
        <img
          src={quebradaImg}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
        <div className="absolute bottom-0 left-0 p-10 xl:p-14">
          <h2 className="text-4xl font-bold tracking-tight text-white xl:text-5xl">
            Gestour
          </h2>
          <p className="mt-3 max-w-sm text-base text-white/70 xl:text-lg">
            Gestión de excursiones y traslados por la Quebrada de Humahuaca.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center bg-white px-4 py-12 sm:px-6 lg:px-8">
        <div className="w-full max-w-sm space-y-8 sm:max-w-md">
          <div className="flex items-center justify-center gap-2 text-gray-900">
            <Compass size={28} strokeWidth={2} aria-hidden="true" />
            <span className="text-2xl font-semibold tracking-tight">Gestour</span>
          </div>

          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              Bienvenido
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Ingresá con tu cuenta del panel administrativo.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div className="space-y-1.5">
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700"
              >
                Email
              </label>
              <div className="relative">
                <Mail
                  size={18}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  id="email"
                  type="email"
                  autoComplete="username"
                  placeholder="tu.email@gestour.com.ar"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="h-12 w-full rounded-lg border border-gray-300 pl-10 pr-3 text-base text-gray-900 outline-none transition-colors focus-visible:border-gray-900 focus-visible:ring-2 focus-visible:ring-gray-900"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700"
              >
                Contraseña
              </label>
              <div className="relative">
                <Lock
                  size={18}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Tu contraseña"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="h-12 w-full rounded-lg border border-gray-300 pl-10 pr-11 text-base text-gray-900 outline-none transition-colors focus-visible:border-gray-900 focus-visible:ring-2 focus-visible:ring-gray-900"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                  aria-pressed={showPassword}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-400 outline-none transition-colors hover:text-gray-600 focus-visible:text-gray-900"
                >
                  {showPassword ? (
                    <EyeOff size={18} aria-hidden="true" />
                  ) : (
                    <Eye size={18} aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-gray-900 font-medium text-white outline-none transition-colors hover:bg-gray-800 focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting && (
                <Loader2 size={18} className="animate-spin" aria-hidden="true" />
              )}
              {isSubmitting ? "Ingresando..." : "Ingresar"}
            </button>

            <p role="alert" aria-live="assertive" className="min-h-5 text-center text-sm text-red-600">
              {error}
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
