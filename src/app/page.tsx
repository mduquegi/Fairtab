import Link from "next/link";
import { FairtabCanvasLoader } from "@/components/three/fairtab-canvas-loader";
import { DemoLoginButton } from "@/modules/auth/components/demo-login-button";

export default function HomePage() {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-canvas text-ink">
      {/* Iluminacion atmosferica de fondo que integra el lienzo 3D con la superficie */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(circle_at_68%_36%,rgba(212,163,115,0.11),transparent_52%),radial-gradient(circle_at_24%_78%,rgba(107,175,141,0.05),transparent_48%)]"
      />

      {/* Escena 3D guiada por scroll (Three.js + React Three Fiber, carga diferida) */}
      <FairtabCanvasLoader />

      {/* Navegacion editorial fija */}
      <header className="sticky top-0 z-20 border-b border-border-subtle/60 bg-canvas/75 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link
            href="/"
            className="text-base font-semibold tracking-tight text-ink"
          >
            Fair<span className="text-accent">Tab</span>
          </Link>

          <nav className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
            >
              Iniciar sesión
            </Link>
            <Link
              href="/dashboard"
              className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
            >
              Mis grupos
            </Link>
          </nav>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-6">
        {/* CAPITULO 1: El Monolito (Un solo cobro compartido) */}
        <section className="flex min-h-[88vh] flex-col justify-start pt-12 pb-52 sm:justify-center sm:py-20">
          <div className="max-w-xl space-y-6">
            <h1 className="text-4xl font-semibold leading-[1.08] tracking-tight text-ink drop-shadow-[0_4px_24px_rgba(18,16,14,0.9)] sm:text-6xl">
              Cuentas compartidas que cuadran hasta el último centavo.
            </h1>

            <p className="max-w-lg text-base leading-relaxed text-ink/85 drop-shadow-[0_2px_16px_rgba(18,16,14,0.95)] sm:text-lg">
              Divide el arriendo, el mercado y tus suscripciones fijas sin hojas
              de cálculo. Rota quién paga cada mes y salda todo un grupo con el
              menor número de transferencias posibles.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/register"
                className="rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
              >
                Crear cuenta gratis
              </Link>
              <DemoLoginButton variant="hero" />
              <Link
                href="/dashboard"
                className="rounded-xl border border-border-subtle bg-surface/85 px-5 py-3 text-sm font-medium text-ink backdrop-blur-sm transition-colors hover:border-accent/50 hover:bg-surface-elevated"
              >
                Mis grupos
              </Link>
            </div>

            <p className="pt-4 text-xs text-ink-muted">
              Desliza hacia abajo para ver cómo FairTab desglosa y equilibra
              cada cobro.
            </p>
          </div>
        </section>

        {/* CAPITULO 2: La Division (La escultura viaja a la izquierda y se abre en 3 partes) */}
        <section className="flex min-h-[90vh] items-center justify-end py-24">
          <div className="w-full max-w-lg space-y-6 rounded-3xl border border-border-subtle/80 bg-surface/80 p-8 backdrop-blur-md sm:p-10">
            <h2 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Ni un centavo perdido, ni el mismo pagando siempre de más.
            </h2>

            <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
              Cuando una factura dividida entre tres deja un centavo suelto,
              FairTab no lo redondea al aire ni se lo cobra todos los meses a la
              misma persona: rota el turno automáticamente en cada nuevo gasto.
            </p>

            <div className="grid gap-4 border-t border-border-subtle pt-6 sm:grid-cols-2">
              <div>
                <p className="text-sm font-semibold text-ink">
                  Turnos en suscripciones
                </p>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  Si este mes pagaste la luz o el streaming completo, el próximo
                  corte cambia solo a nombre de tu compañero.
                </p>
              </div>

              <div>
                <p className="text-sm font-semibold text-ink">
                  Integridad histórica
                </p>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  Si un servicio sube de tarifa el mes entrante, los balances de
                  los meses anteriores permanecen intactos.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CAPITULO 3: Transicion 3D -> Interfaz 2D real en equilibrio */}
        <section className="flex min-h-[92vh] flex-col items-center justify-center py-24">
          <div className="max-w-2xl rounded-3xl bg-[radial-gradient(ellipse_at_center,rgba(18,16,14,0.88)_0%,rgba(18,16,14,0.45)_58%,transparent_80%)] px-6 py-4 text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-ink drop-shadow-[0_4px_20px_rgba(18,16,14,0.95)] sm:text-5xl">
              De varias facturas cruzadas a una sola transferencia limpia.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm font-medium leading-relaxed text-ink/90 drop-shadow-[0_2px_14px_rgba(18,16,14,1)] sm:text-base">
              Nuestro motor compensa pagos mutuos y simplifica cadenas de deuda
              entre compañeros antes de sugerir quién le transfiere a quién.
            </p>
          </div>

          {/* Muestra 2D real del panel de FairTab integrando la escena 3D con la UI */}
          <div className="mt-12 w-full max-w-3xl rounded-3xl border border-border-subtle bg-surface/90 p-6 shadow-2xl backdrop-blur-md sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-5">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="text-lg font-semibold text-ink">
                    Apartamento 302
                  </span>
                  <span className="rounded-md border border-border-subtle bg-canvas px-2 py-0.5 font-mono text-xs text-ink-muted">
                    COP
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-ink-muted">
                  3 integrantes · 2 suscripciones con turnos rotativos
                </p>
              </div>

              <div className="text-right">
                <p className="text-xs text-ink-muted">Tu balance neto</p>
                <p className="tabular-money text-xl font-semibold text-positive">
                  +$ 42.500
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-border-subtle bg-canvas/90 p-4">
                <p className="text-xs font-medium text-ink-muted">
                  Próximo corte automático
                </p>
                <p className="mt-1.5 text-sm font-semibold text-ink">
                  Internet Fibra · Día 15
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  Turno actual:{" "}
                  <span className="font-medium text-accent">
                    Magdalena Cardona
                  </span>
                </p>
              </div>

              <div className="rounded-2xl border border-border-subtle bg-canvas/90 p-4">
                <p className="text-xs font-medium text-ink-muted">
                  Liquidación simplificada
                </p>
                <p className="mt-1.5 text-sm text-ink">
                  <strong className="text-negative">Carlos</strong>{" "}
                  <span className="text-ink-muted">paga directo a</span>{" "}
                  <strong className="text-positive">ti</strong>
                </p>
                <p className="tabular-money mt-1 text-sm font-semibold text-ink">
                  $ 42.500
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle pt-5">
              <p className="text-xs text-ink-muted">
                Sin hojas de Excel. Sin errores de punto flotante.
              </p>
              <Link
                href="/register"
                className="rounded-xl bg-accent px-5 py-2.5 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
              >
                Abrir mi primer grupo
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-border-subtle/60 bg-canvas/80 py-8 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 text-xs text-ink-muted sm:flex-row">
          <p>FairTab — Gestión de finanzas y suscripciones compartidas.</p>
          <p>Construido con Next.js, PostgreSQL, Prisma y Three.js.</p>
        </div>
      </footer>
    </div>
  );
}
