"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn, signUp, useSession } from "@/modules/auth/client";
import { DemoLoginButton } from "./demo-login-button";

type AuthFormProps = {
  mode: "login" | "register";
};

function EyeIcon({ open }: { open: boolean }) {
  if (open) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4"
        aria-hidden="true"
      >
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
        <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </svg>
    );
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const { data: activeSession } = useSession();
  const isRegister = mode === "register";

  useEffect(() => {
    if (activeSession?.user) {
      router.replace("/dashboard");
    }
  }, [activeSession, router]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  const passwordsMismatch =
    isRegister && confirmPassword.length > 0 && password !== confirmPassword;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    if (isRegister && password !== confirmPassword) {
      setErrorMessage("Las contraseñas no coinciden. Verifícalas por favor.");
      return;
    }

    setIsPending(true);

    try {
      if (isRegister) {
        const { error } = await signUp.email({
          name: name.trim(),
          email: email.trim(),
          password,
        });

        if (error) {
          setErrorMessage(
            error.message ||
              "No pudimos crear la cuenta. Verifica que el correo no esté registrado y la contraseña tenga al menos 8 caracteres."
          );
          setIsPending(false);
          return;
        }
      } else {
        const { error } = await signIn.email({
          email: email.trim(),
          password,
        });

        if (error) {
          setErrorMessage("Correo o contraseña incorrectos. Intenta de nuevo.");
          setIsPending(false);
          return;
        }
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setErrorMessage("Ocurrió un problema de conexión. Intenta nuevamente.");
      setIsPending(false);
    }
  }

  return (
    <div className="surface-card relative w-full max-w-md overflow-hidden rounded-2xl p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-20 h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(212,163,115,0.16),transparent_70%)]"
      />

      <div className="relative space-y-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-sm font-semibold text-ink transition-colors hover:text-accent"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-accent/40 bg-accent/10 text-accent">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M12 3L21 8l-9 5-9-5 9-5z" />
              <path d="M3 13l9 5 9-5" />
              <path d="M3 17.5l9 5 9-5" />
            </svg>
          </span>
          <span>
            Fair<span className="text-accent">Tab</span>
          </span>
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          {isRegister ? "Crea tu cuenta" : "Inicia sesión"}
        </h1>
        <p className="text-sm text-ink-muted">
          {isRegister
            ? "Empieza a organizar gastos y suscripciones con tu grupo."
            : "Accede a tus grupos y revisa tus balances pendientes."}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {isRegister && (
          <div className="space-y-1.5">
            <label htmlFor="name" className="block text-sm font-medium text-ink">
              Nombre
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Mariana"
              className="w-full rounded-lg border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            />
          </div>
        )}

        <div className="space-y-1.5">
          <label htmlFor="email" className="block text-sm font-medium text-ink">
            Correo electrónico
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tu@correo.com"
            className="w-full rounded-lg border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="password"
            className="block text-sm font-medium text-ink"
          >
            Contraseña
          </label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              autoComplete={isRegister ? "new-password" : "current-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 8 caracteres"
              className="w-full rounded-lg border border-border-subtle bg-canvas py-2.5 pl-3.5 pr-10 text-sm text-ink placeholder:text-ink-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={
                showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
              }
              className="absolute inset-y-0 right-0 flex items-center px-3 text-ink-muted transition-colors hover:text-ink"
            >
              <EyeIcon open={showPassword} />
            </button>
          </div>
        </div>

        {isRegister && (
          <div className="space-y-1.5">
            <label
              htmlFor="confirmPassword"
              className="block text-sm font-medium text-ink"
            >
              Confirmar contraseña
            </label>
            <div className="relative">
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                required
                minLength={8}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repite tu contraseña"
                className={`w-full rounded-lg border bg-canvas py-2.5 pl-3.5 pr-10 text-sm text-ink placeholder:text-ink-muted/60 focus-visible:outline-none focus-visible:ring-2 ${
                  passwordsMismatch
                    ? "border-negative focus-visible:ring-negative"
                    : "border-border-subtle focus-visible:ring-accent"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={
                  showConfirmPassword
                    ? "Ocultar confirmación de contraseña"
                    : "Mostrar confirmación de contraseña"
                }
                className="absolute inset-y-0 right-0 flex items-center px-3 text-ink-muted transition-colors hover:text-ink"
              >
                <EyeIcon open={showConfirmPassword} />
              </button>
            </div>
            {passwordsMismatch && (
              <p className="text-xs text-negative">
                Las contraseñas aún no coinciden.
              </p>
            )}
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="rounded-lg border border-negative/40 bg-negative/10 px-3.5 py-2.5 text-sm text-negative"
          >
            {errorMessage}
          </div>
        )}

        <button
          type="submit"
          disabled={isPending || passwordsMismatch}
          className="mt-2 w-full rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending
            ? isRegister
              ? "Creando cuenta..."
              : "Entrando..."
            : isRegister
              ? "Crear cuenta"
              : "Entrar"}
        </button>
      </form>

      <div className="mt-6 border-t border-border-subtle pt-5">
        <DemoLoginButton variant="compact" />
      </div>

      <p className="mt-5 text-center text-sm text-ink-muted">
        {isRegister ? "¿Ya tienes una cuenta?" : "¿Aún no tienes cuenta?"}{" "}
        <Link
          href={isRegister ? "/login" : "/register"}
          className="font-medium text-accent hover:text-accent-hover"
        >
          {isRegister ? "Inicia sesión" : "Regístrate aquí"}
        </Link>
      </p>
    </div>
  );
}
