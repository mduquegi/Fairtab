export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col justify-center px-6 py-16">
      <header className="max-w-xl space-y-4">
        <p className="text-sm font-medium text-accent">FairTab</p>
        <h1 className="text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
          Cuentas claras en cada gasto y suscripción compartida.
        </h1>
        <p className="text-base leading-relaxed text-ink-muted">
          Base visual configurada. Esta vista valida nuestra paleta oscura
          cálida, el contraste de lectura y la alineación numérica antes de
          conectar la base de datos.
        </p>
      </header>

      <section className="mt-12 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border-subtle bg-surface p-5">
          <p className="text-sm text-ink-muted">Suscripciones activas</p>
          <p className="tabular-money mt-2 text-2xl font-semibold text-ink">
            $42.00
          </p>
          <p className="mt-1 text-xs text-ink-muted">3 servicios mensuales</p>
        </div>

        <div className="rounded-xl border border-border-subtle bg-surface p-5">
          <p className="text-sm text-ink-muted">Te deben en Apto 302</p>
          <p className="tabular-money mt-2 text-2xl font-semibold text-positive">
            +$18.50
          </p>
          <p className="mt-1 text-xs text-ink-muted">2 compañeros pendientes</p>
        </div>

        <div className="rounded-xl border border-border-subtle bg-surface p-5">
          <p className="text-sm text-ink-muted">Próximo corte</p>
          <p className="tabular-money mt-2 text-2xl font-semibold text-negative">
            -$7.33
          </p>
          <p className="mt-1 text-xs text-ink-muted">Spotify Familiar · día 15</p>
        </div>
      </section>

      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          className="rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
        >
          Entrar a mis grupos
        </button>
        <button
          type="button"
          className="rounded-lg border border-border-subtle bg-surface px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-surface-elevated"
        >
          Probar demostración
        </button>
      </div>
    </main>
  );
}
