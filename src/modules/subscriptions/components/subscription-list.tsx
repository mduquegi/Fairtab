import { formatCents } from "@/lib/currency";
import {
  deleteSubscriptionAction,
  recordSubscriptionChargeAction,
} from "../actions";
import type { getGroupSubscriptions } from "../queries";

type SubscriptionItem = Awaited<
  ReturnType<typeof getGroupSubscriptions>
>[number];

type SubscriptionListProps = {
  groupId: string;
  currency: string;
  currentUserId: string;
  subscriptions: SubscriptionItem[];
};

export function SubscriptionList({
  groupId,
  currency,
  currentUserId,
  subscriptions,
}: SubscriptionListProps) {
  if (subscriptions.length === 0) {
    return null;
  }

  return (
    <div className="surface-card w-full min-w-0 overflow-hidden rounded-2xl p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-ink">
          Suscripciones recurrentes
        </h2>
        <span className="text-xs text-ink-muted">
          {subscriptions.length}{" "}
          {subscriptions.length === 1 ? "activa" : "activas"}
        </span>
      </div>

      <ul className="mt-4 divide-y divide-border-subtle">
        {subscriptions.map((sub) => {
          const nextDateLabel = new Intl.DateTimeFormat("es-CO", {
            day: "numeric",
            month: "short",
            year: "numeric",
            timeZone: "UTC",
          }).format(sub.nextBillingDate);

          const payerName =
            sub.paidBy.id === currentUserId ? "Ti (Tú)" : sub.paidBy.name;

          return (
            <li key={sub.id} className="py-4 first:pt-0 last:pb-0">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-ink">{sub.name}</p>
                    <span className="rounded-md border border-border-subtle bg-canvas px-2 py-0.5 text-[11px] text-ink-muted">
                      {sub.billingCycle === "MONTHLY" ? "Mensual" : "Anual"} ·
                      día {sub.billingDay}
                    </span>
                    {sub.rotatePayer && (
                      <span className="rounded-md border border-accent/40 bg-accent/10 px-2 py-0.5 text-[11px] text-accent">
                        Turnos rotativos
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-xs text-ink-muted">
                    Próximo corte: <span className="text-ink">{nextDateLabel}</span>{" "}
                    ·{" "}
                    {sub.rotatePayer ? "Turno actual de pago: " : "Paga: "}
                    <strong className="font-medium text-accent">
                      {payerName}
                    </strong>
                  </p>
                </div>

                <p className="tabular-money text-base font-semibold text-ink">
                  {formatCents(sub.amountCents, currency)}
                </p>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                <form action={recordSubscriptionChargeAction}>
                  <input type="hidden" name="subscriptionId" value={sub.id} />
                  <input type="hidden" name="groupId" value={groupId} />
                  <button
                    type="submit"
                    className="rounded-lg bg-accent px-3.5 py-1.5 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
                  >
                    Registrar cobro del ciclo
                  </button>
                </form>

                <form action={deleteSubscriptionAction}>
                  <input type="hidden" name="subscriptionId" value={sub.id} />
                  <input type="hidden" name="groupId" value={groupId} />
                  <button
                    type="submit"
                    className="rounded-lg border border-border-subtle bg-canvas px-3 py-1.5 text-xs text-ink-muted transition-colors hover:text-negative"
                  >
                    Eliminar plantilla
                  </button>
                </form>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
