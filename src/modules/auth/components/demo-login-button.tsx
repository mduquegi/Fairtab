"use client";

import { useFormStatus } from "react-dom";
import { enterDemoModeAction } from "../demo-action";

function DemoSubmitInner({ variant }: { variant: "hero" | "compact" }) {
  const { pending } = useFormStatus();

  if (variant === "compact") {
    return (
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg border border-accent/40 bg-accent/10 px-4 py-2.5 text-sm font-medium text-accent transition-colors hover:bg-accent/20 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending
          ? "Preparando entorno de demostración..."
          : "Probar Modo Demo en 1 clic (sin registro)"}
      </button>
    );
  }

  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-xl border border-accent/45 bg-accent/12 px-6 py-3 text-sm font-semibold text-accent backdrop-blur-sm transition-colors hover:bg-accent/20 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
    >
      {pending ? "Abriendo Demo..." : "Probar Demo en 1 clic"}
    </button>
  );
}

export function DemoLoginButton({
  variant = "hero",
}: {
  variant?: "hero" | "compact";
}) {
  return (
    <form
      action={enterDemoModeAction}
      className={variant === "compact" ? "w-full" : "w-full sm:w-auto"}
    >
      <DemoSubmitInner variant={variant} />
    </form>
  );
}
