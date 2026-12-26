"use client";

import { useActionState, useEffect, useRef } from "react";
import {
  createSubscriptionAction,
  type SubscriptionActionState,
} from "../actions";
import { BILLING_CYCLES } from "../schemas";

type MemberOption = {
  id: string;
  name: string;
};

type CreateSubscriptionFormProps = {
  groupId: string;
  currency: string;
  currentUserId: string;
  members: MemberOption[];
};

const initialState: SubscriptionActionState = {};

export function CreateSubscriptionForm({
  groupId,
  currency,
  currentUserId,
  members,
}: CreateSubscriptionFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, isPending] = useActionState(
    createSubscriptionAction,
    initialState
  );

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className="surface-card w-full min-w-0 overflow-hidden rounded-2xl p-5 sm:p-6"
    >
      <input type="hidden" name="groupId" value={groupId} />

      <h2 className="text-base font-semibold text-ink">
        Nueva suscripción recurrente
      </h2>
      <p className="mt-1 text-sm text-ink-muted">
        Configura una plantilla fija para registrar cada ciclo en un clic.
      </p>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 [&>*]:min-w-0">
        <div className="space-y-1.5 sm:col-span-2">
          <label
            htmlFor="sub-name"
            className="block text-sm font-medium text-ink"
          >
            Servicio o factura fija
          </label>
          <input
            id="sub-name"
            name="name"
            type="text"
            required
            maxLength={60}
            placeholder="Ej. Spotify Familiar o Internet Hogar"
            className="w-full rounded-lg border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="sub-amount"
            className="block text-sm font-medium text-ink"
          >
            Monto ({currency})
          </label>
          <input
            id="sub-amount"
            name="amount"
            type="text"
            inputMode="decimal"
            required
            placeholder={currency === "COP" ? "Ej. 24500" : "Ej. 14.99"}
            className="tabular-money w-full rounded-lg border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="sub-cycle"
            className="block text-sm font-medium text-ink"
          >
            Frecuencia
          </label>
          <select
            id="sub-cycle"
            name="billingCycle"
            defaultValue="MONTHLY"
            className="w-full rounded-lg border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {BILLING_CYCLES.map((cycle) => (
              <option key={cycle.value} value={cycle.value}>
                {cycle.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="sub-day"
            className="block text-sm font-medium text-ink"
          >
            Día de corte (1–31)
          </label>
          <input
            id="sub-day"
            name="billingDay"
            type="number"
            min={1}
            max={31}
            defaultValue={15}
            required
            className="tabular-money w-full rounded-lg border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="sub-payer"
            className="block text-sm font-medium text-ink"
          >
            ¿Quién paga el primer corte?
          </label>
          <select
            id="sub-payer"
            name="paidById"
            defaultValue={currentUserId}
            className="w-full rounded-lg border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {members.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name}
                {member.id === currentUserId ? " (Tú)" : ""}
              </option>
            ))}
          </select>
        </div>
      </div>

      <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-border-subtle bg-canvas p-3.5 transition-colors hover:border-accent/40">
        <input
          type="checkbox"
          name="rotatePayer"
          className="mt-0.5 h-4 w-4 accent-accent"
        />
        <div className="text-xs">
          <p className="font-medium text-ink">
            Turnar quién paga en cada ciclo
          </p>
          <p className="mt-0.5 text-ink-muted">
            Cada vez que registres un cobro, FairTab pasará automáticamente el
            siguiente turno al próximo integrante del grupo.
          </p>
        </div>
      </label>

      {state.error && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-negative/40 bg-negative/10 px-3.5 py-2.5 text-sm text-negative"
        >
          {state.error}
        </div>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="mt-5 w-full rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Guardando suscripción..." : "Guardar suscripción"}
      </button>
    </form>
  );
}
