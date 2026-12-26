import { UserAvatar } from "@/components/ui/user-avatar";
import { formatCents } from "@/lib/currency";
import { deleteSettlementAction, recordSettlementAction } from "../actions";
import type { SuggestedTransfer } from "../balance-math";
import type { getGroupSettlements } from "../queries";

type SettlementRecord = Awaited<ReturnType<typeof getGroupSettlements>>[number];

type DebtSettlementPanelProps = {
  groupId: string;
  currency: string;
  currentUserId: string;
  transfers: SuggestedTransfer[];
  settlements: SettlementRecord[];
};

export function DebtSettlementPanel({
  groupId,
  currency,
  currentUserId,
  transfers,
  settlements,
}: DebtSettlementPanelProps) {
  return (
    <div className="surface-card w-full min-w-0 overflow-hidden rounded-2xl p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-ink">
          Cuentas por saldar
        </h2>
        <span className="text-xs text-ink-muted">
          {transfers.length === 0
            ? "Grupo al día"
            : `${transfers.length} ${
                transfers.length === 1
                  ? "pago sugerido"
                  : "pagos sugeridos"
              }`}
        </span>
      </div>

      {transfers.length === 0 ? (
        <div className="mt-4 flex items-center gap-3 rounded-xl border border-positive/30 bg-positive/10 px-4 py-3.5 text-sm text-positive">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-5 w-5 shrink-0"
            aria-hidden="true"
          >
            <path d="M20 6L9 17l-5-5" />
          </svg>
          <span>
            Todas las cuentas están saldadas. Nadie le debe dinero a nadie en
            este momento.
          </span>
        </div>
      ) : (
        <ul className="mt-4 space-y-3">
          {transfers.map((transfer) => {
            const fromLabel =
              transfer.fromUserId === currentUserId
                ? "Tú"
                : transfer.fromName;
            const toLabel =
              transfer.toUserId === currentUserId ? "Ti" : transfer.toName;

            return (
              <li
                key={`${transfer.fromUserId}-${transfer.toUserId}`}
                className="rounded-xl border border-border-subtle bg-canvas/85 p-4"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-2.5 text-sm text-ink">
                    <UserAvatar name={transfer.fromName} size="sm" />
                    <strong className="font-semibold text-negative">
                      {fromLabel}
                    </strong>

                    <span
                      className="inline-flex items-center text-ink-muted"
                      aria-hidden="true"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        className="h-4 w-4 text-accent"
                      >
                        <path d="M5 12h14" />
                        <path d="M13 6l6 6-6 6" />
                      </svg>
                    </span>

                    <UserAvatar
                      name={transfer.toName}
                      tone="positive"
                      size="sm"
                    />
                    <strong className="font-semibold text-positive">
                      {toLabel}
                    </strong>
                  </div>

                  <p className="tabular-money text-base font-semibold text-ink">
                    {formatCents(transfer.amountCents, currency)}
                  </p>
                </div>

                <form
                  action={recordSettlementAction}
                  className="mt-3.5 flex flex-col gap-2 sm:flex-row"
                >
                  <input type="hidden" name="groupId" value={groupId} />
                  <input
                    type="hidden"
                    name="fromUserId"
                    value={transfer.fromUserId}
                  />
                  <input
                    type="hidden"
                    name="toUserId"
                    value={transfer.toUserId}
                  />
                  <input
                    type="hidden"
                    name="amountCents"
                    value={transfer.amountCents}
                  />

                  <input
                    type="text"
                    name="note"
                    maxLength={80}
                    placeholder="Nota opcional (ej. Nequi / Efectivo)"
                    className="flex-1 rounded-lg border border-border-subtle bg-surface px-3 py-1.5 text-xs text-ink placeholder:text-ink-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  />

                  <button
                    type="submit"
                    className="rounded-lg bg-accent px-3.5 py-1.5 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
                  >
                    Saldar cuenta
                  </button>
                </form>
              </li>
            );
          })}
        </ul>
      )}

      {settlements.length > 0 && (
        <div className="mt-6 border-t border-border-subtle pt-4">
          <p className="text-xs font-medium text-ink-muted">
            Liquidaciones registradas ({settlements.length})
          </p>
          <ul className="mt-2.5 space-y-2">
            {settlements.map((item) => {
              const dateLabel = new Intl.DateTimeFormat("es-CO", {
                day: "numeric",
                month: "short",
              }).format(item.paidAt);

              return (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-2 text-xs text-ink-muted"
                >
                  <span>
                    <strong className="font-medium text-ink">
                      {item.fromUser.id === currentUserId
                        ? "Tú"
                        : item.fromUser.name}
                    </strong>{" "}
                    pagó{" "}
                    <strong className="tabular-money font-medium text-positive">
                      {formatCents(item.amountCents, currency)}
                    </strong>{" "}
                    a{" "}
                    <strong className="font-medium text-ink">
                      {item.toUser.id === currentUserId
                        ? "ti"
                        : item.toUser.name}
                    </strong>
                    {item.note ? ` · ${item.note}` : ""} ({dateLabel})
                  </span>

                  <form action={deleteSettlementAction}>
                    <input
                      type="hidden"
                      name="settlementId"
                      value={item.id}
                    />
                    <input type="hidden" name="groupId" value={groupId} />
                    <button
                      type="submit"
                      className="text-ink-muted transition-colors hover:text-negative"
                    >
                      Deshacer
                    </button>
                  </form>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
