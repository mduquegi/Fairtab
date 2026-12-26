import { formatCents } from "@/lib/currency";

type BalanceSummaryCardsProps = {
  currency: string;
  totalGroupExpensesCents: number;
  currentUserNetCents: number;
  monthlySubscriptionsCents: number;
  activeSubscriptionsCount: number;
};

export function BalanceSummaryCards({
  currency,
  totalGroupExpensesCents,
  currentUserNetCents,
  monthlySubscriptionsCents,
  activeSubscriptionsCount,
}: BalanceSummaryCardsProps) {
  const isPositive = currentUserNetCents > 0;
  const isNegative = currentUserNetCents < 0;

  const balanceColorClass = isPositive
    ? "text-positive"
    : isNegative
      ? "text-negative"
      : "text-ink";

  const glowClass = isPositive
    ? "bg-[radial-gradient(circle,rgba(107,175,141,0.18),transparent_70%)]"
    : isNegative
      ? "bg-[radial-gradient(circle,rgba(217,122,108,0.18),transparent_70%)]"
      : "bg-[radial-gradient(circle,rgba(212,163,115,0.14),transparent_70%)]";

  const iconBadgeClass = isPositive
    ? "border-positive/35 bg-positive/10 text-positive"
    : isNegative
      ? "border-negative/35 bg-negative/10 text-negative"
      : "border-border-subtle bg-canvas text-ink-muted";

  const balancePrefix = isPositive ? "+" : isNegative ? "-" : "";
  const formattedUserBalance = `${balancePrefix}${formatCents(
    Math.abs(currentUserNetCents),
    currency
  )}`;

  const balanceSubtitle = isPositive
    ? "Te deben en este grupo"
    : isNegative
      ? "Debes en este grupo"
      : "Estás completamente al día";

  return (
    <section className="grid gap-4 sm:grid-cols-3">
      <div className="surface-card relative overflow-hidden rounded-2xl p-5">
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full ${glowClass}`}
        />
        <div className="relative flex items-center justify-between">
          <p className="text-xs font-medium text-ink-muted">Tu balance neto</p>
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-lg border ${iconBadgeClass}`}
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              className="h-4 w-4"
            >
              <path d="M12 3v18" />
              <path d="M17 7.5c0-1.9-2.2-3.5-5-3.5S7 5.6 7 7.5 9.2 11 12 11s5 1.6 5 3.5S14.8 18 12 18s-5-1.6-5-3.5" />
            </svg>
          </span>
        </div>
        <p
          className={`tabular-money relative mt-2 text-2xl font-semibold ${balanceColorClass}`}
        >
          {formattedUserBalance}
        </p>
        <p className="relative mt-1 text-xs text-ink-muted">
          {balanceSubtitle}
        </p>
      </div>

      <div className="surface-card relative overflow-hidden rounded-2xl p-5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full bg-[radial-gradient(circle,rgba(242,236,225,0.08),transparent_70%)]"
        />
        <div className="relative flex items-center justify-between">
          <p className="text-xs font-medium text-ink-muted">
            Gasto histórico del grupo
          </p>
          <span
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle bg-canvas text-ink-muted"
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              className="h-4 w-4"
            >
              <path d="M4 19h16" />
              <path d="M7 15v-4" />
              <path d="M12 15V7" />
              <path d="M17 15v-6" />
            </svg>
          </span>
        </div>
        <p className="tabular-money relative mt-2 text-2xl font-semibold text-ink">
          {formatCents(totalGroupExpensesCents, currency)}
        </p>
        <p className="relative mt-1 text-xs text-ink-muted">
          Acumulado total en {currency}
        </p>
      </div>

      <div className="surface-card relative overflow-hidden rounded-2xl p-5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full bg-[radial-gradient(circle,rgba(212,163,115,0.16),transparent_70%)]"
        />
        <div className="relative flex items-center justify-between">
          <p className="text-xs font-medium text-ink-muted">
            Carga fija mensual
          </p>
          <span
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-accent/35 bg-accent/10 text-accent"
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              className="h-4 w-4"
            >
              <path d="M17 2l4 4-4 4" />
              <path d="M3 11v-1a4 4 0 0 1 4-4h14" />
              <path d="M7 22l-4-4 4-4" />
              <path d="M21 13v1a4 4 0 0 1-4 4H3" />
            </svg>
          </span>
        </div>
        <p className="tabular-money relative mt-2 text-2xl font-semibold text-ink">
          {formatCents(monthlySubscriptionsCents, currency)}
        </p>
        <p className="relative mt-1 text-xs text-ink-muted">
          {activeSubscriptionsCount}{" "}
          {activeSubscriptionsCount === 1
            ? "suscripción activa"
            : "suscripciones activas"}
        </p>
      </div>
    </section>
  );
}
