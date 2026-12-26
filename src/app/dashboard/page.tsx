import { Suspense } from "react";
import Link from "next/link";
import { SignOutButton } from "@/modules/auth/components/sign-out-button";
import { requireAuth } from "@/modules/auth/session";
import { CreateGroupForm } from "@/modules/groups/components/create-group-form";
import { JoinGroupForm } from "@/modules/groups/components/join-group-form";
import { getUserGroups } from "@/modules/groups/queries";

async function DashboardContent() {
  const session = await requireAuth();
  const memberships = await getUserGroups(session.user.id);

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
            Selecciona uno de tus grupos para gestionar gastos y suscripciones,
            o crea un espacio nuevo.
          </p>
        </div>

        <section className="mt-10">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-ink">Mis grupos</h2>
            <span className="text-xs text-ink-muted">
              {memberships.length}{" "}
              {memberships.length === 1 ? "grupo activo" : "grupos activos"}
            </span>
          </div>

          {memberships.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-border-subtle bg-surface p-8">
              <p className="text-base font-medium text-ink">
                Todavía no perteneces a ningún grupo
              </p>
              <p className="mt-1 max-w-lg text-sm text-ink-muted">
                Usa el formulario de abajo para crear tu primer grupo o pega el
                código de invitación que te haya compartido un compañero.
              </p>
            </div>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {memberships.map(({ group, role }) => (
                <Link
                  key={group.id}
                  href={`/groups/${group.id}`}
                  className="group rounded-2xl border border-border-subtle bg-surface p-6 transition-colors hover:border-accent/50 hover:bg-surface-elevated"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold text-ink group-hover:text-accent">
                        {group.name}
                      </h3>
                      {group.description && (
                        <p className="mt-1 line-clamp-1 text-sm text-ink-muted">
                          {group.description}
                        </p>
                      )}
                    </div>
                    <span className="rounded-md border border-border-subtle bg-canvas px-2.5 py-1 font-mono text-xs font-medium text-ink-muted">
                      {group.currency}
                    </span>
                  </div>

                  <div className="mt-5 flex items-center justify-between text-xs text-ink-muted">
                    <span>
                      {group._count.members}{" "}
                      {group._count.members === 1 ? "miembro" : "miembros"} ·{" "}
                      {group._count.expenses}{" "}
                      {group._count.expenses === 1 ? "gasto" : "gastos"}
                    </span>
                    <span className="text-ink">
                      {role === "ADMIN" ? "Admin" : "Miembro"}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="mt-12 grid gap-6 lg:grid-cols-2">
          <CreateGroupForm />
          <JoinGroupForm />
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
