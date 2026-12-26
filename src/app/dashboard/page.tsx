import { Suspense } from "react";
import Link from "next/link";
import { DashboardMiniCanvas } from "@/components/three/dashboard-mini-canvas";
import { AmbientBackdrop } from "@/components/ui/ambient-backdrop";
import { UserAvatar } from "@/components/ui/user-avatar";
import { SignOutButton } from "@/modules/auth/components/sign-out-button";
import { requireAuth } from "@/modules/auth/session";
import { CreateGroupForm } from "@/modules/groups/components/create-group-form";
import { JoinGroupForm } from "@/modules/groups/components/join-group-form";
import { getUserGroups } from "@/modules/groups/queries";

async function DashboardContent() {
  const session = await requireAuth();
  const memberships = await getUserGroups(session.user.id);

  const totalExpensesCount = memberships.reduce(
    (sum, m) => sum + m.group._count.expenses,
    0
  );
  const totalSubscriptionsCount = memberships.reduce(
    (sum, m) => sum + m.group._count.subscriptions,
    0
  );

  return (
    <div className="relative z-10">
      <header className="sticky top-0 z-20 border-b border-border-subtle/70 bg-canvas/75 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6 sm:py-4">
          <Link
            href="/"
            className="shrink-0 text-base font-semibold tracking-tight text-ink"
          >
            Fair<span className="text-accent">Tab</span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3.5">
            {session.user.isDemo && (
              <span className="hidden rounded-md border border-accent/40 bg-accent/10 px-2.5 py-1 text-xs font-medium text-accent sm:inline">
                Sesión Demo
              </span>
            )}
            <div className="hidden items-center gap-2.5 sm:flex">
              <UserAvatar name={session.user.name} tone="accent" size="sm" />
              <span className="text-sm text-ink-muted">
                {session.user.email}
              </span>
            </div>
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
        {/* Banner superior con escultura 3D interactiva de bolsillo */}
        <section className="surface-card relative overflow-hidden rounded-3xl p-5 sm:p-8">
          <div className="grid items-center gap-6 sm:grid-cols-12">
            <div className="space-y-4 sm:col-span-8">
              <div>
                <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                  Hola, {session.user.name}
                </h1>
                <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-ink-muted">
                  Selecciona uno de tus espacios compartidos para revisar
                  balances, suscripciones rotativas o saldar cuentas.
                </p>
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <div className="rounded-xl border border-border-subtle bg-canvas/80 px-3.5 py-2">
                  <p className="text-[11px] text-ink-muted">Grupos activos</p>
                  <p className="tabular-money text-base font-semibold text-ink">
                    {memberships.length}
                  </p>
                </div>
                <div className="rounded-xl border border-border-subtle bg-canvas/80 px-3.5 py-2">
                  <p className="text-[11px] text-ink-muted">
                    Gastos registrados
                  </p>
                  <p className="tabular-money text-base font-semibold text-ink">
                    {totalExpensesCount}
                  </p>
                </div>
                <div className="rounded-xl border border-border-subtle bg-canvas/80 px-3.5 py-2">
                  <p className="text-[11px] text-ink-muted">
                    Suscripciones fijas
                  </p>
                  <p className="tabular-money text-base font-semibold text-accent">
                    {totalSubscriptionsCount}
                  </p>
                </div>
              </div>
            </div>

            <div className="sm:col-span-4">
              <DashboardMiniCanvas />
            </div>
          </div>
        </section>

        <section className="mt-10">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-ink">Mis grupos</h2>
            <span className="text-xs text-ink-muted">
              {memberships.length}{" "}
              {memberships.length === 1 ? "espacio" : "espacios"}
            </span>
          </div>

          {memberships.length === 0 ? (
            <div className="surface-card mt-4 rounded-2xl p-8">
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
                  className="surface-card surface-card-interactive group relative overflow-hidden rounded-2xl p-6"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-14 -right-14 h-32 w-32 rounded-full bg-[radial-gradient(circle,rgba(212,163,115,0.12),transparent_70%)] transition-opacity group-hover:opacity-100"
                  />

                  <div className="relative flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-accent/35 bg-accent/10 font-semibold text-accent">
                        {group.name.slice(0, 2).toUpperCase()}
                      </span>
                      <div>
                        <h3 className="text-lg font-semibold text-ink transition-colors group-hover:text-accent">
                          {group.name}
                        </h3>
                        <p className="mt-0.5 line-clamp-1 text-sm text-ink-muted">
                          {group.description ?? "Espacio de gastos compartidos"}
                        </p>
                      </div>
                    </div>

                    <span className="rounded-md border border-border-subtle bg-canvas px-2.5 py-1 font-mono text-xs font-medium text-ink-muted">
                      {group.currency}
                    </span>
                  </div>

                  <div className="relative mt-6 flex items-center justify-between border-t border-border-subtle/70 pt-3.5 text-xs text-ink-muted">
                    <div className="flex items-center gap-3">
                      <span>
                        {group._count.members}{" "}
                        {group._count.members === 1 ? "miembro" : "miembros"}
                      </span>
                      <span>·</span>
                      <span>
                        {group._count.expenses}{" "}
                        {group._count.expenses === 1 ? "gasto" : "gastos"}
                      </span>
                      <span>·</span>
                      <span>
                        {group._count.subscriptions}{" "}
                        {group._count.subscriptions === 1 ? "fijo" : "fijos"}
                      </span>
                    </div>

                    <span
                      className={`rounded-md px-2 py-0.5 font-medium ${
                        role === "ADMIN"
                          ? "bg-accent/15 text-accent"
                          : "bg-canvas text-ink-muted"
                      }`}
                    >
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
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="relative z-10">
      <header className="border-b border-border-subtle/70 bg-canvas/75">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <span className="text-base font-semibold text-accent">FairTab</span>
          <div className="h-9 w-28 animate-pulse rounded-lg bg-surface-elevated" />
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-10">
        <div className="h-48 w-full animate-pulse rounded-3xl border border-border-subtle bg-surface" />
        <div className="mt-10 h-36 w-full animate-pulse rounded-2xl border border-border-subtle bg-surface" />
      </main>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-canvas">
      <AmbientBackdrop />
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent />
      </Suspense>
    </div>
  );
}
