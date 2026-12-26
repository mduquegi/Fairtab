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
      <div className="rounded-2xl border border-border-subtle bg-surface p-5">
        <p className="text-xs font-medium text-ink-muted">Tu balance neto</p>
        <p
          className={`tabular-money mt-2 text-2xl font-semibold ${balanceColorClass}`}
        >
          {formattedUserBalance}
        </p>
        <p className="mt-1 text-xs text-ink-muted">{balanceSubtitle}</p>
      </div>

      <div className="rounded-2xl border border-border-subtle bg-surface p-5">
        <p className="text-xs font-medium text-ink-muted">
          Gasto histórico del grupo
        </p>
        <p className="tabular-money mt-2 text-2xl font-semibold text-ink">
          {formatCents(totalGroupExpensesCents, currency)}
        </p>
        <p className="mt-1 text-xs text-ink-muted">
          Acumulado total en {currency}
        </p>
      </div>

      <div className="rounded-2xl border border-border-subtle bg-surface p-5">
        <p className="text-xs font-medium text-ink-muted">
          Carga fija mensual
        </p>
        <p className="tabular-money mt-2 text-2xl font-semibold text-ink">
          {formatCents(monthlySubscriptionsCents, currency)}
        </p>
        <p className="mt-1 text-xs text-ink-muted">
          {activeSubscriptionsCount}{" "}
          {activeSubscriptionsCount === 1
            ? "suscripción activa"
            : "suscripciones activas"}
        </p>
      </div>
    </section>
  );
}
