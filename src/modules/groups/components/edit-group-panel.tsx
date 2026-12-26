"use client";

import { useActionState, useEffect, useState } from "react";
import { updateGroupAction, type GroupActionState } from "../actions";
import { SUPPORTED_CURRENCIES } from "../schemas";

type EditGroupPanelProps = {
  groupId: string;
  initialName: string;
  initialDescription: string | null;
  initialCurrency: string;
  isAdmin: boolean;
  hasMovements: boolean;
};

const initialState: GroupActionState = {};

export function EditGroupPanel({
  groupId,
  initialName,
  initialDescription,
  initialCurrency,
  isAdmin,
  hasMovements,
}: EditGroupPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [state, formAction, isPending] = useActionState(
    updateGroupAction,
    initialState
  );

  useEffect(() => {
    if (state.success) {
      setIsOpen(false);
    }
  }, [state]);

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-semibold tracking-tight text-ink">
              {initialName}
            </h1>
            <span className="rounded-md border border-border-subtle bg-surface px-2.5 py-1 font-mono text-xs font-medium text-ink-muted">
              {initialCurrency}
            </span>
          </div>
          {initialDescription && (
            <p className="mt-1.5 text-sm text-ink-muted">
              {initialDescription}
            </p>
          )}
        </div>

        {isAdmin && !isOpen && (
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="self-start rounded-lg border border-border-subtle bg-surface px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-accent/50 hover:bg-surface-elevated"
          >
            Editar grupo
          </button>
        )}
      </div>

      {isAdmin && isOpen && (
        <form
          action={formAction}
          className="mt-4 w-full rounded-2xl border border-accent/40 bg-surface p-6"
        >
          <input type="hidden" name="groupId" value={groupId} />

          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-ink">
              Editar especificaciones del grupo
            </h2>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-xs text-ink-muted transition-colors hover:text-ink"
            >
              Cerrar
            </button>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="edit-group-name"
                className="block text-sm font-medium text-ink"
              >
                Nombre del grupo
              </label>
              <input
                id="edit-group-name"
                name="name"
                type="text"
                required
                maxLength={60}
                defaultValue={initialName}
                className="w-full rounded-lg border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="edit-group-currency"
                className="block text-sm font-medium text-ink"
              >
                Moneda
              </label>
              <select
                id="edit-group-currency"
                name="currency"
                defaultValue={initialCurrency}
                disabled={hasMovements}
                className="w-full rounded-lg border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-60"
              >
                {SUPPORTED_CURRENCIES.map((currency) => (
                  <option key={currency.code} value={currency.code}>
                    {currency.label}
                  </option>
                ))}
              </select>
              {hasMovements && (
                <p className="text-[11px] text-ink-muted">
                  La moneda queda fija cuando ya existen gastos o suscripciones
                  para no mezclar divisas.
                </p>
              )}
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label
                htmlFor="edit-group-description"
                className="block text-sm font-medium text-ink"
              >
                Descripción <span className="text-ink-muted">(opcional)</span>
              </label>
              <input
                id="edit-group-description"
                name="description"
                type="text"
                maxLength={140}
                defaultValue={initialDescription ?? ""}
                placeholder="Ej. Gastos mensuales y servicios compartidos"
                className="w-full rounded-lg border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              />
            </div>
          </div>

          {state.error && (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-negative/40 bg-negative/10 px-3.5 py-2.5 text-sm text-negative"
            >
              {state.error}
            </div>
          )}

          <div className="mt-5 flex flex-wrap justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-lg border border-border-subtle bg-canvas px-4 py-2 text-xs font-medium text-ink-muted transition-colors hover:text-ink"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-hover disabled:opacity-60"
            >
              {isPending ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
