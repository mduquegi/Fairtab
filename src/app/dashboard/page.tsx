import { Suspense } from "react";
import Link from "next/link";
import { SignOutButton } from "@/modules/auth/components/sign-out-button";
import { requireAuth } from "@/modules/auth/session";

async function DashboardContent() {
  // Se ejecuta en el servidor detras de <Suspense> sin bloquear la carga instantanea
  const session = await requireAuth();

  return (
    <>
      <header className="border-b border-border-subtle bg-surface/60">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link href="/dashboard" className="text-base font-semibold text-accent">
            FairTab
          </Link>

          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-ink-muted sm:inline">
              {session.user.email}
            </span>
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-12">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight text-ink">
            Hola, {session.user.name}
          </h1>
          <p className="text-sm text-ink-muted">
            Tu sesión está activa y protegida en PostgreSQL. En la siguiente
            etapa conectaremos aquí tus grupos y suscripciones compartidas.
          </p>
        </div>

        <section className="mt-10 rounded-2xl border border-border-subtle bg-surface p-8">
          <h2 className="text-lg font-medium text-ink">Aún no tienes grupos</h2>
          <p className="mt-1 max-w-lg text-sm text-ink-muted">
            Cuando construyamos el módulo de Grupos en la Etapa 4, desde aquí
            podrás crear tu primer espacio compartido o unirte con un código de
            invitación.
          </p>
        </section>
      </main>
    </>
  );
}

function DashboardSkeleton() {
  return (
    <>
      <header className="border-b border-border-subtle bg-surface/60">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <span className="text-base font-semibold text-accent">FairTab</span>
          <div className="h-9 w-28 animate-pulse rounded-lg bg-surface-elevated" />
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-12">
        <div className="h-9 w-56 animate-pulse rounded-lg bg-surface-elevated" />
        <div className="mt-3 h-4 w-96 max-w-full animate-pulse rounded bg-surface" />
        <div className="mt-10 h-36 w-full animate-pulse rounded-2xl border border-border-subtle bg-surface" />
      </main>
    </>
  );
}

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-canvas">
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent />
      </Suspense>
    </div>
  );
}
