"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { createExpenseAction, type ExpenseActionState } from "../actions";
import { EXPENSE_CATEGORIES } from "../schemas";

type MemberOption = {
  id: string;
  name: string;
};

type CreateExpenseFormProps = {
  groupId: string;
  currency: string;
  currentUserId: string;
  members: MemberOption[];
};

const initialState: ExpenseActionState = {};

export function CreateExpenseForm({
  groupId,
  currency,
  currentUserId,
  members,
}: CreateExpenseFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, isPending] = useActionState(
    createExpenseAction,
    initialState
  );

  const [splitType, setSplitType] = useState<"EQUAL" | "EXACT">("EQUAL");
  const [expenseDate, setExpenseDate] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    members.map((m) => m.id)
  );

  useEffect(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    setExpenseDate(`${year}-${month}-${day}`);
  }, []);

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
      setSplitType("EQUAL");
      setSelectedIds(members.map((m) => m.id));
    }
  }, [state, members]);

  function toggleParticipant(userId: string) {
    setSelectedIds((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  }

  return (
    <form
      ref={formRef}
      action={formAction}
      className="surface-card w-full min-w-0 overflow-hidden rounded-2xl p-5 sm:p-6"
    >
      <input type="hidden" name="groupId" value={groupId} />
      <input type="hidden" name="splitType" value={splitType} />

      <h2 className="text-base font-semibold text-ink">Registrar nuevo gasto</h2>
      <p className="mt-1 text-sm text-ink-muted">
        Se guardará con división exacta al centavo en {currency}.
      </p>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 [&>*]:min-w-0">
        <div className="space-y-1.5 sm:col-span-2">
          <label
            htmlFor="expense-title"
            className="block text-sm font-medium text-ink"
          >
            Concepto
          </label>
          <input
            id="expense-title"
            name="title"
            type="text"
            required
            maxLength={80}
            placeholder="Ej. Mes de Spotify o Mercado semanal"
            className="w-full rounded-lg border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="expense-amount"
            className="block text-sm font-medium text-ink"
          >
            Monto ({currency})
          </label>
          <input
            id="expense-amount"
            name="amount"
            type="text"
            inputMode="decimal"
            required
            placeholder={currency === "COP" ? "Ej. 26900" : "Ej. 15.50"}
            className="tabular-money w-full rounded-lg border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="expense-category"
            className="block text-sm font-medium text-ink"
          >
            Categoría
          </label>
          <select
            id="expense-category"
            name="category"
            defaultValue="SUBSCRIPTION"
            className="w-full rounded-lg border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {EXPENSE_CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="expense-payer"
            className="block text-sm font-medium text-ink"
          >
            ¿Quién pagó?
          </label>
          <select
            id="expense-payer"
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

        <div className="space-y-1.5">
          <label
            htmlFor="expense-date"
            className="block text-sm font-medium text-ink"
          >
            Fecha
          </label>
          <input
            id="expense-date"
            name="expenseDate"
            type="date"
            required
            value={expenseDate}
            onChange={(e) => setExpenseDate(e.target.value)}
            className="w-full rounded-lg border border-border-subtle bg-canvas px-3.5 py-2.5 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          />
        </div>
      </div>

      <div className="mt-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-medium text-ink">
            ¿Cómo se divide?
          </span>

          <div className="inline-flex rounded-lg border border-border-subtle bg-canvas p-1">
            <button
              type="button"
              onClick={() => setSplitType("EQUAL")}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                splitType === "EQUAL"
                  ? "bg-surface-elevated text-accent"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              Partes iguales
            </button>
            <button
              type="button"
              onClick={() => setSplitType("EXACT")}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                splitType === "EXACT"
                  ? "bg-surface-elevated text-accent"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              Montos exactos
            </button>
          </div>
        </div>

        {splitType === "EQUAL" ? (
          <div className="rounded-xl border border-border-subtle bg-canvas p-3.5">
            <p className="mb-2.5 text-xs text-ink-muted">
              Marca quiénes participan en este gasto:
            </p>
            <div className="space-y-2">
              {members.map((member) => {
                const checked = selectedIds.includes(member.id);
                return (
                  <label
                    key={member.id}
                    className="flex cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-surface"
                  >
                    <span className="text-ink">
                      {member.name}
                      {member.id === currentUserId && (
                        <span className="ml-1 text-xs text-accent">(Tú)</span>
                      )}
                    </span>
                    <input
                      type="checkbox"
                      name="participants"
                      value={member.id}
                      checked={checked}
                      onChange={() => toggleParticipant(member.id)}
                      className="h-4 w-4 accent-accent"
                    />
                  </label>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-border-subtle bg-canvas p-3.5">
            <p className="mb-2.5 text-xs text-ink-muted">
              Escribe cuánto le corresponde a cada persona (la suma debe cuadrar
              con el total):
            </p>
            <div className="space-y-2.5">
              {members.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between gap-3"
                >
                  <label
                    htmlFor={`exact-${member.id}`}
                    className="min-w-0 flex-1 truncate text-sm text-ink"
                  >
                    {member.name}
                    {member.id === currentUserId && (
                      <span className="ml-1 text-xs text-accent">(Tú)</span>
                    )}
                  </label>
                  <input
                    id={`exact-${member.id}`}
                    name={`exact_${member.id}`}
                    type="text"
                    inputMode="decimal"
                    placeholder="0"
                    className="tabular-money w-28 shrink-0 rounded-lg border border-border-subtle bg-surface px-3 py-1.5 text-right text-sm text-ink placeholder:text-ink-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:w-36"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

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
        {isPending ? "Guardando gasto..." : "Guardar gasto"}
      </button>
    </form>
  );
}
