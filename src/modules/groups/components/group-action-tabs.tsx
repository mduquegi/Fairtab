"use client";

import { useState } from "react";
import { CreateExpenseForm } from "@/modules/expenses/components/create-expense-form";
import { CreateSubscriptionForm } from "@/modules/subscriptions/components/create-subscription-form";

type MemberOption = {
  id: string;
  name: string;
};

type GroupActionTabsProps = {
  groupId: string;
  currency: string;
  currentUserId: string;
  members: MemberOption[];
};

export function GroupActionTabs({
  groupId,
  currency,
  currentUserId,
  members,
}: GroupActionTabsProps) {
  const [activeTab, setActiveTab] = useState<"expense" | "subscription">(
    "expense"
  );

  return (
    <div className="w-full min-w-0 space-y-3">
      <div className="grid w-full grid-cols-2 rounded-xl border border-border-subtle bg-surface p-1">
        <button
          type="button"
          onClick={() => setActiveTab("expense")}
          className={`truncate rounded-lg px-2 py-2 text-xs font-semibold transition-colors ${
            activeTab === "expense"
              ? "bg-surface-elevated text-accent"
              : "text-ink-muted hover:text-ink"
          }`}
        >
          Gasto único
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("subscription")}
          className={`truncate rounded-lg px-2 py-2 text-xs font-semibold transition-colors ${
            activeTab === "subscription"
              ? "bg-surface-elevated text-accent"
              : "text-ink-muted hover:text-ink"
          }`}
        >
          Suscripción fija
        </button>
      </div>

      {activeTab === "expense" ? (
        <CreateExpenseForm
          groupId={groupId}
          currency={currency}
          currentUserId={currentUserId}
          members={members}
        />
      ) : (
        <CreateSubscriptionForm
          groupId={groupId}
          currency={currency}
          currentUserId={currentUserId}
          members={members}
        />
      )}
    </div>
  );
}
