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

  return (
    <div className="rounded-2xl border border-border-subtle bg-surface p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-ink">
          Distribución por categoría
        </h2>
        <span className="text-xs text-ink-muted">
          {rows.length} {rows.length === 1 ? "categoría" : "categorías"}
        </span>
      </div>

      {/* Barra apilada general */}
      <div
        className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-canvas"
        aria-hidden="true"
      >
        {rows.map((row) => (
          <div
            key={row.category}
            style={{
              width: `${row.percentage}%`,
              backgroundColor: row.color,
            }}
            title={`${row.label}: ${row.percentage.toFixed(1)}%`}
          />
        ))}
      </div>

      <ul className="mt-5 space-y-3">
        {rows.map((row) => (
          <li key={row.category} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: row.color }}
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

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-canvas">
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
  );
}
