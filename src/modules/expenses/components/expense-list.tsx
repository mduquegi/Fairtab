import { formatCents } from "@/lib/currency";
import { deleteExpenseAction } from "../actions";
import type { getGroupExpenses } from "../queries";
import { CATEGORY_LABELS } from "../schemas";

type ExpenseItem = Awaited<ReturnType<typeof getGroupExpenses>>[number];

type ExpenseListProps = {
  groupId: string;
  currency: string;
  currentUserId: string;
  expenses: ExpenseItem[];
};

export function ExpenseList({
  groupId,
  currency,
  currentUserId,
  expenses,
}: ExpenseListProps) {
  if (expenses.length === 0) {
    return (
      <div className="surface-card w-full min-w-0 overflow-hidden rounded-2xl p-5 sm:p-6">
        <h2 className="text-base font-semibold text-ink">Historial de gastos</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Aún no hay gastos registrados en este grupo. Agrega el primero en el
          formulario para ver cómo se calcula cada parte.
        </p>
      </div>
    );
  }

  return (
    <div className="surface-card w-full min-w-0 overflow-hidden rounded-2xl p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-ink">Historial de gastos</h2>
        <span className="text-xs text-ink-muted">
          {expenses.length}{" "}
          {expenses.length === 1 ? "registro" : "registros"}
        </span>
      </div>

      <ul className="mt-5 divide-y divide-border-subtle">
        {expenses.map((expense) => {
          const formattedDate = new Intl.DateTimeFormat("es-CO", {
            day: "numeric",
            month: "short",
            year: "numeric",
            timeZone: "UTC",
          }).format(expense.expenseDate);

          const payerLabel =
            expense.paidBy.id === currentUserId
              ? "Pagaste tú"
              : `Pagó ${expense.paidBy.name}`;

          return (
            <li
              key={expense.id}
              className="py-4 first:pt-0 last:pb-0"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-ink">
                      {expense.title}
                    </p>
                    <span className="rounded-md border border-border-subtle bg-canvas px-2 py-0.5 text-[11px] text-ink-muted">
                      {CATEGORY_LABELS[expense.category] ?? expense.category}
                    </span>
                    {expense.subscription && (
                      <span className="rounded-md border border-accent/40 bg-accent/10 px-2 py-0.5 text-[11px] text-accent">
                        Recurrente
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-xs text-ink-muted">
                    {payerLabel} · {formattedDate} ·{" "}
                    {expense.splitType === "EQUAL"
                      ? "Partes iguales"
                      : "Montos exactos"}
                  </p>
                </div>

                <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                  <p className="tabular-money text-base font-semibold text-ink">
                    {formatCents(expense.amountCents, currency)}
                  </p>

                  <form action={deleteExpenseAction}>
                    <input type="hidden" name="expenseId" value={expense.id} />
                    <input type="hidden" name="groupId" value={groupId} />
                    <button
                      type="submit"
                      title="Eliminar gasto"
                      aria-label={`Eliminar gasto ${expense.title}`}
                      className="rounded-md px-2 py-1 text-xs text-ink-muted transition-colors hover:bg-canvas hover:text-negative"
                    >
                      Eliminar
                    </button>
                  </form>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {expense.splits.map((split) => (
                  <span
                    key={split.id}
                    className="tabular-money rounded-lg border border-border-subtle bg-canvas px-2.5 py-1 text-xs text-ink-muted"
                  >
                    {split.user.id === currentUserId ? "Tú" : split.user.name}:{" "}
                    <strong className="font-medium text-ink">
                      {formatCents(split.amountCents, currency)}
                    </strong>
                  </span>
                ))}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
