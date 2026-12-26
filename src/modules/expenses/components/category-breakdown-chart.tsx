import { formatCents } from "@/lib/currency";
import { CATEGORY_LABELS } from "../schemas";

type ExpenseForChart = {
  category: string;
  amountCents: number;
};

type CategoryBreakdownChartProps = {
  currency: string;
  expenses: ExpenseForChart[];
};

const CATEGORY_COLORS: Record<string, string> = {
  SUBSCRIPTION: "#d4a373",
  UTILITIES: "#6baf8d",
  HOUSING: "#c9846b",
  FOOD: "#b09e80",
  ENTERTAINMENT: "#8f9aa5",
  OTHER: "#736b63",
};

export function CategoryBreakdownChart({
  currency,
  expenses,
}: CategoryBreakdownChartProps) {
  if (expenses.length === 0) {
    return null;
  }

  const totalCents = expenses.reduce((sum, e) => sum + e.amountCents, 0);
  if (totalCents <= 0) return null;

  const totalsByCategory = new Map<string, number>();
  for (const expense of expenses) {
    totalsByCategory.set(
      expense.category,
      (totalsByCategory.get(expense.category) ?? 0) + expense.amountCents
    );
  }

  const rows = Array.from(totalsByCategory.entries())
    .map(([category, amountCents]) => ({
      category,
      label: CATEGORY_LABELS[category] ?? category,
      amountCents,
      percentage: (amountCents / totalCents) * 100,
      color: CATEGORY_COLORS[category] ?? "#d4a373",
    }))
    .sort((a, b) => b.amountCents - a.amountCents);

  // Geometria del anillo Donut SVG
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  let cumulativePercent = 0;

  const donutSegments = rows.map((row) => {
    const strokeLength = (row.percentage / 100) * circumference;
    const dashOffset = -(cumulativePercent / 100) * circumference;
    cumulativePercent += row.percentage;
    return {
      ...row,
      strokeLength,
      dashOffset,
    };
  });

  return (
    <div className="surface-card w-full min-w-0 overflow-hidden rounded-2xl p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-ink">
          Distribución por categoría
        </h2>
        <span className="text-xs text-ink-muted">
          {rows.length} {rows.length === 1 ? "categoría" : "categorías"}
        </span>
      </div>

      <div className="mt-5 grid items-center gap-6 sm:grid-cols-12">
        {/* Grafico Donut SVG vectorial */}
        <div className="relative mx-auto flex h-36 w-36 items-center justify-center sm:col-span-4">
          <svg
            viewBox="0 0 128 128"
            className="h-full w-full -rotate-90"
            aria-hidden="true"
          >
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke="rgba(47, 42, 36, 0.7)"
              strokeWidth="12"
            />
            {donutSegments.map((seg) => (
              <circle
                key={seg.category}
                cx="64"
                cy="64"
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth="12"
                strokeDasharray={`${Math.max(0, seg.strokeLength - 1.5)} ${circumference}`}
                strokeDashoffset={seg.dashOffset}
                strokeLinecap="butt"
              />
            ))}
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center px-3 text-center">
            <span className="text-[10px] text-ink-muted">Total</span>
            <span className="tabular-money mt-0.5 text-xs font-semibold text-ink">
              {formatCents(totalCents, currency)}
            </span>
          </div>
        </div>

        {/* Barras detalladas por categoria */}
        <ul className="space-y-3.5 sm:col-span-8">
          {rows.map((row) => (
            <li key={row.category} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full"
                    style={{
                      backgroundColor: row.color,
                      boxShadow: `0 0 10px ${row.color}66`,
                    }}
                  />
                  <span className="font-medium text-ink">{row.label}</span>
                  <span className="tabular-money text-ink-muted">
                    ({row.percentage.toFixed(0)}%)
                  </span>
                </div>

                <span className="tabular-money font-medium text-ink">
                  {formatCents(row.amountCents, currency)}
                </span>
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full bg-canvas">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${row.percentage}%`,
                    backgroundColor: row.color,
                  }}
                />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
