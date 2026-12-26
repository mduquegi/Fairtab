import Link from "next/link";
import { FairtabCanvasLoader } from "@/components/three/fairtab-canvas-loader";
import { DemoLoginButton } from "@/modules/auth/components/demo-login-button";

export default function HomePage() {
  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-canvas text-ink">
      {/* Iluminacion atmosferica de fondo que integra el lienzo 3D con la superficie */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(circle_at_68%_36%,rgba(212,163,115,0.11),transparent_52%),radial-gradient(circle_at_24%_78%,rgba(107,175,141,0.05),transparent_48%)]"
      />

      {/* Escena 3D guiada por scroll (Three.js + React Three Fiber, carga diferida) */}
      <FairtabCanvasLoader />

      {/* Navegacion editorial fija */}
      <header className="sticky top-0 z-20 border-b border-border-subtle/60 bg-canvas/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5 sm:px-6 sm:py-4">
          <Link
            href="/"
            className="text-base font-semibold tracking-tight text-ink"
          >
            Fair<span className="text-accent">Tab</span>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/login"
              className="hidden rounded-lg px-3.5 py-2 text-sm font-medium text-ink-muted transition-colors hover:text-ink sm:inline-block"
            >
              Iniciar sesión
            </Link>
            <Link
              href="/dashboard"
              className="rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-hover sm:text-sm"
            >
              Mis grupos
            </Link>
          </nav>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6">
        {/* CAPITULO 1: El Monolito (Un solo cobro compartido) */}
        <section className="flex min-h-[86vh] flex-col justify-start pb-16 md:min-h-[88vh] md:justify-center md:py-20">
          {/* Escenario despejado superior en movil para la escultura 3D */}
          <div aria-hidden="true" className="h-52 w-full shrink-0 md:hidden" />

          <div className="max-w-xl space-y-5 rounded-2xl bg-gradient-to-b from-canvas/75 via-canvas/95 to-canvas pt-4 pb-2 sm:space-y-6 md:bg-none md:p-0">
            <h1 className="text-[1.85rem] font-semibold leading-[1.15] tracking-tight text-ink sm:text-5xl md:text-6xl md:leading-[1.08] md:drop-shadow-[0_4px_24px_rgba(18,16,14,0.9)]">
              Cuentas compartidas que cuadran hasta el último centavo.
            </h1>

            <p className="max-w-lg text-[15px] leading-relaxed text-ink/85 sm:text-base md:text-lg md:drop-shadow-[0_2px_16px_rgba(18,16,14,0.95)]">
              Divide gastos de vivienda y suscripciones fijas sin hojas de
              cálculo. Rota quién paga cada mes y salda todo tu grupo en una
              sola transferencia.
            </p>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                href="/register"
                className="rounded-xl bg-accent px-6 py-3.5 text-center text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover sm:py-3"
              >
                Crear cuenta gratis
              </Link>
              <DemoLoginButton variant="hero" />
            </div>

            <p className="hidden pt-3 text-xs text-ink-muted md:block">
              Desliza hacia abajo para ver cómo FairTab desglosa y equilibra
              cada cobro.
            </p>
          </div>
        </section>

        {/* Ventana abierta en movil para apreciar la separacion en 3 fichas */}
        <div aria-hidden="true" className="h-52 w-full md:hidden" />

        {/* CAPITULO 2: La Division */}
        <section className="flex items-center justify-end py-12 md:min-h-[90vh] md:py-24">
          <div className="w-full max-w-lg space-y-6 rounded-3xl border border-border-subtle/80 bg-surface/95 p-6 backdrop-blur-md sm:p-10 md:bg-surface/80">
            <h2 className="text-2xl font-semibold leading-snug tracking-tight text-ink sm:text-4xl">
              Ni un centavo perdido, ni el mismo pagando siempre de más.
            </h2>

            <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
              Cuando una factura dividida entre tres deja un centavo suelto,
              FairTab no lo redondea al aire ni se lo cobra todos los meses a la
              misma persona: rota el turno automáticamente en cada nuevo gasto.
            </p>

            <div className="grid gap-5 border-t border-border-subtle pt-6 sm:grid-cols-2">
              <div>
                <p className="text-sm font-semibold text-ink">
                  Turnos en suscripciones
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                  Si este mes pagaste la luz o el streaming completo, el próximo
                  corte cambia solo a nombre de tu compañero.
                </p>
              </div>

              <div>
                <p className="text-sm font-semibold text-ink">
                  Integridad histórica
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                  Si un servicio sube de tarifa el mes entrante, los balances de
                  los meses anteriores permanecen intactos.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Ventana abierta en movil para ver las 3 fichas nivelarse en equilibrio */}
        <div aria-hidden="true" className="h-52 w-full md:hidden" />

        {/* CAPITULO 3: Transicion 3D -> Interfaz 2D real en equilibrio */}
        <section className="flex flex-col items-center justify-center pt-10 pb-24 md:min-h-[92vh] md:py-24">
          <div className="max-w-2xl rounded-2xl bg-canvas/90 px-4 py-4 text-center backdrop-blur-sm md:bg-[radial-gradient(ellipse_at_center,rgba(18,16,14,0.88)_0%,rgba(18,16,14,0.45)_58%,transparent_80%)] md:px-6 md:backdrop-blur-none">
            <h2 className="text-2xl font-semibold leading-snug tracking-tight text-ink sm:text-5xl md:drop-shadow-[0_4px_20px_rgba(18,16,14,0.95)]">
              De varias facturas cruzadas a una sola transferencia limpia.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ink/90 sm:mt-4 sm:text-base md:drop-shadow-[0_2px_14px_rgba(18,16,14,1)]">
              Nuestro motor compensa pagos mutuos y simplifica cadenas de deuda
              entre compañeros antes de sugerir quién le transfiere a quién.
            </p>
          </div>

          {/* Muestra 2D real del panel de FairTab */}
          <div className="mt-8 w-full max-w-3xl rounded-3xl border border-border-subtle bg-surface/95 p-5 shadow-2xl backdrop-blur-md sm:mt-12 sm:p-8 md:bg-surface/90">
            <div className="flex flex-col gap-3 border-b border-border-subtle pb-5 sm:flex-row sm:items-center sm:justify-between">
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

              <div className="sm:text-right">
                <p className="text-xs text-ink-muted">Tu balance neto</p>
                <p className="tabular-money text-xl font-semibold text-positive">
                  +$ 42.500
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-3.5 sm:grid-cols-2 sm:gap-4">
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

            <div className="mt-6 flex flex-col gap-3 border-t border-border-subtle pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-ink-muted">
                Sin hojas de Excel. Sin errores de punto flotante.
              </p>
              <Link
                href="/register"
                className="rounded-xl bg-accent px-5 py-3 text-center text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-hover sm:py-2.5"
              >
                Abrir mi primer grupo
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-border-subtle/60 bg-canvas/85 py-8 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 text-center text-xs text-ink-muted sm:flex-row sm:text-left">
          <p>FairTab — Gestión de finanzas y suscripciones compartidas.</p>
          <p>Construido con Next.js, PostgreSQL, Prisma y Three.js.</p>
        </div>
      </footer>
    </div>
  );
}
