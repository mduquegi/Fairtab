"use client";

import { useActionState } from "react";
import { joinGroupByCodeAction, type GroupActionState } from "../actions";

const initialState: GroupActionState = {};

export function JoinGroupForm({ defaultCode = "" }: { defaultCode?: string }) {
  const [state, formAction, isPending] = useActionState(
    joinGroupByCodeAction,
    initialState
  );

  return (
    <form
      action={formAction}
      className="rounded-2xl border border-border-subtle bg-surface p-6"
    >
      <h2 className="text-lg font-semibold text-ink">Unirme con un código</h2>
      <p className="mt-1 text-sm text-ink-muted">
        Si alguien te compartió un código (ej. <code className="font-mono text-ink">FT-8K2M9P</code>), pégalo aquí.
      </p>

      <div className="mt-5 space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="invite-code"
            className="block text-sm font-medium text-ink"
          >
            Código de invitación
          </label>
          <input
            id="invite-code"
            name="inviteCode"
            type="text"
            required
            defaultValue={defaultCode}
            placeholder="FT-XXXXXX"
            className="w-full rounded-lg border border-border-subtle bg-canvas px-3.5 py-2.5 font-mono text-sm uppercase tracking-wider text-ink placeholder:text-ink-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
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
          className="w-full rounded-lg border border-border-subtle bg-surface-elevated px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-accent/50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Uniéndome..." : "Unirme al grupo"}
        </button>
      </div>
    </form>
  );
}
