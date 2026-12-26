import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AmbientBackdrop } from "@/components/ui/ambient-backdrop";
import { getCurrentSession } from "@/modules/auth/session";
import { JoinGroupForm } from "@/modules/groups/components/join-group-form";
import { getGroupByInviteCode } from "@/modules/groups/queries";

type JoinPageProps = {
  params: Promise<{ code: string }>;
};

async function JoinGroupContent({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const [group, session] = await Promise.all([
    getGroupByInviteCode(code),
    getCurrentSession(),
  ]);

  if (!group) {
    notFound();
  }

  if (!session) {
    return (
      <div className="w-full max-w-md rounded-2xl border border-border-subtle bg-surface p-8 text-center">
        <p className="text-sm font-medium text-accent">Invitación a FairTab</p>
        <h1 className="mt-2 text-2xl font-semibold text-ink">{group.name}</h1>
        <p className="mt-2 text-sm text-ink-muted">
          Inicia sesión o crea tu cuenta primero para unirte a este grupo con el
          código <code className="font-mono text-ink">{group.inviteCode}</code>.
        </p>

        <div className="mt-6 flex flex-col gap-3">
          <Link
            href="/login"
            className="rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
          >
            Iniciar sesión
          </Link>
          <Link
            href="/register"
            className="rounded-lg border border-border-subtle bg-canvas px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-surface-elevated"
          >
            Crear cuenta
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md space-y-4">
      <div className="rounded-2xl border border-border-subtle bg-surface p-6">
        <p className="text-xs font-medium text-accent">Invitación encontrada</p>
        <h1 className="mt-1 text-2xl font-semibold text-ink">{group.name}</h1>
        <p className="mt-1 text-sm text-ink-muted">
          {group._count.members}{" "}
          {group._count.members === 1 ? "miembro actual" : "miembros actuales"}{" "}
          · Moneda {group.currency}
        </p>
      </div>

      <JoinGroupForm defaultCode={group.inviteCode} />
    </div>
  );
}

export default function JoinPage({ params }: JoinPageProps) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-canvas px-6 py-12">
      <AmbientBackdrop />
      <div className="relative z-10 flex w-full justify-center">
        <Suspense
          fallback={
            <div className="h-56 w-full max-w-md animate-pulse rounded-2xl border border-border-subtle bg-surface" />
          }
        >
          <JoinGroupContent params={params} />
        </Suspense>
      </div>
    </main>
  );
}
