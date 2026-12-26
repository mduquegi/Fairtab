"use client";

import { useActionState } from "react";
import { createGroupAction, type GroupActionState } from "../actions";
import { SUPPORTED_CURRENCIES } from "../schemas";

const initialState: GroupActionState = {};

export function CreateGroupForm() {
  const [state, formAction, isPending] = useActionState(
    createGroupAction,
    initialState
  );

  return (
    <form
      action={formAction}
      className="rounded-2xl border border-border-subtle bg-surface p-6"
    >
      <h2 className="text-lg font-semibold text-ink">Crear nuevo grupo</h2>
      <p className="mt-1 text-sm text-ink-muted">
        Ideal para tu apartamento, un viaje o suscripciones familiares.
      </p>

      <div className="mt-5 space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="group-name"
            className="block text-sm font-medium text-ink"
          >
            Nombre del grupo
          </label>
          <input
            id="group-name"
            name="name"
            type="text"
            required
            maxLength={60}
            placeholder="Ej. Apto 302 o Familia Streaming"
            className="w-full rounded-lg border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="group-currency"
            className="block text-sm font-medium text-ink"
          >
            Moneda del grupo
          </label>
          <select
            id="group-currency"
            name="currency"
            defaultValue="COP"
            className="w-full rounded-lg border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {SUPPORTED_CURRENCIES.map((currency) => (
              <option key={currency.code} value={currency.code}>
                {currency.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="group-description"
            className="block text-sm font-medium text-ink"
          >
            Descripción <span className="text-ink-muted">(opcional)</span>
          </label>
          <input
            id="group-description"
            name="description"
            type="text"
            maxLength={140}
            placeholder="Ej. Servicios mensuales e internet"
            className="w-full rounded-lg border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          />
        </div>

        {state.error && (
          <div
            role="alert"
            className="rounded-lg border border-negative/40 bg-negative/10 px-3.5 py-2.5 text-sm text-negative"
          >
            {state.error}
          </div>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Creando grupo..." : "Crear grupo"}
        </button>
      </div>
    </form>
  );
}
