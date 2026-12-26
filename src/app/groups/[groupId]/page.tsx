import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AmbientBackdrop } from "@/components/ui/ambient-backdrop";
import { UserAvatar } from "@/components/ui/user-avatar";
import { formatCents } from "@/lib/currency";
import { SignOutButton } from "@/modules/auth/components/sign-out-button";
import { requireAuth } from "@/modules/auth/session";
import { CategoryBreakdownChart } from "@/modules/expenses/components/category-breakdown-chart";
import { ExpenseList } from "@/modules/expenses/components/expense-list";
import { getGroupExpenses } from "@/modules/expenses/queries";
import { EditGroupPanel } from "@/modules/groups/components/edit-group-panel";
import { GroupActionTabs } from "@/modules/groups/components/group-action-tabs";
import { InviteCard } from "@/modules/groups/components/invite-card";
import { getGroupForMember } from "@/modules/groups/queries";
import {
  calculateMemberBalances,
  simplifyDebts,
} from "@/modules/settlements/balance-math";
import { BalanceSummaryCards } from "@/modules/settlements/components/balance-summary-cards";
import { DebtSettlementPanel } from "@/modules/settlements/components/debt-settlement-panel";
import { getGroupSettlements } from "@/modules/settlements/queries";
import { SubscriptionList } from "@/modules/subscriptions/components/subscription-list";
import { getGroupSubscriptions } from "@/modules/subscriptions/queries";

type GroupPageProps = {
  params: Promise<{ groupId: string }>;
};

async function GroupDetailContent({
  params,
}: {
  params: Promise<{ groupId: string }>;
}) {
  const session = await requireAuth();
  const { groupId } = await params;

  const membership = await getGroupForMember(groupId, session.user.id);

  if (!membership) {
    notFound();
  }

  const { group } = membership;
  const [expenses, subscriptions, settlements] = await Promise.all([
    getGroupExpenses(group.id),
    getGroupSubscriptions(group.id),
    getGroupSettlements(group.id),
  ]);

  const memberOptions = group.members.map((m) => ({
    id: m.user.id,
    name: m.user.name,
  }));

  const balances = calculateMemberBalances(
    group.members.map((m) => ({ userId: m.user.id, name: m.user.name })),
    expenses.map((e) => ({
      paidById: e.paidBy.id,
      amountCents: e.amountCents,
      splits: e.splits.map((s) => ({
        userId: s.user.id,
        amountCents: s.amountCents,
      })),
    })),
    settlements.map((s) => ({
      fromUserId: s.fromUser.id,
      toUserId: s.toUser.id,
      amountCents: s.amountCents,
    }))
  );

  const suggestedTransfers = simplifyDebts(balances);

  const currentUserNetCents =
    balances.find((b) => b.userId === session.user.id)?.netCents ?? 0;

  const totalGroupExpensesCents = expenses.reduce(
    (sum, e) => sum + e.amountCents,
    0
  );

  const activeSubscriptions = subscriptions.filter((s) => s.isActive);
  const monthlySubscriptionsCents = activeSubscriptions.reduce(
    (sum, s) =>
      sum +
      (s.billingCycle === "YEARLY"
        ? Math.round(s.amountCents / 12)
        : s.amountCents),
    0
  );

  return (
    <div className="relative z-10">
      <header className="sticky top-0 z-20 border-b border-border-subtle/70 bg-canvas/75 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <Link
              href="/dashboard"
              className="shrink-0 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
            >
              Mis grupos
            </Link>
            <span className="text-border-subtle">/</span>
            <span className="truncate text-sm font-semibold text-accent">
              {group.name}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {session.user.isDemo && (
              <span className="hidden rounded-md border border-accent/40 bg-accent/10 px-2.5 py-1 text-xs font-medium text-accent sm:inline">
                Sesión Demo
              </span>
            )}
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:space-y-8 sm:px-6 sm:py-10">
        <EditGroupPanel
          groupId={group.id}
          initialName={group.name}
          initialDescription={group.description}
          initialCurrency={group.currency}
          isAdmin={membership.role === "ADMIN"}
          hasMovements={
            expenses.length > 0 ||
            subscriptions.length > 0 ||
            settlements.length > 0
          }
        />

        <BalanceSummaryCards
          currency={group.currency}
          totalGroupExpensesCents={totalGroupExpensesCents}
          currentUserNetCents={currentUserNetCents}
          monthlySubscriptionsCents={monthlySubscriptionsCents}
          activeSubscriptionsCount={activeSubscriptions.length}
        />

        <InviteCard inviteCode={group.inviteCode} />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="min-w-0 space-y-6 lg:col-span-5">
            <GroupActionTabs
              groupId={group.id}
              currency={group.currency}
              currentUserId={session.user.id}
              members={memberOptions}
            />

            <section className="surface-card w-full min-w-0 overflow-hidden rounded-2xl p-5 sm:p-6">
              <h2 className="text-base font-semibold text-ink">
                Miembros ({group.members.length})
              </h2>
              <ul className="mt-4 divide-y divide-border-subtle">
                {group.members.map((member) => {
                  const isCurrentUser = member.user.id === session.user.id;
                  const memberNet =
                    balances.find((b) => b.userId === member.user.id)
                      ?.netCents ?? 0;

                  return (
                    <li
                      key={member.id}
                      className="flex flex-wrap items-center justify-between gap-2.5 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <UserAvatar
                          name={member.user.name}
                          tone={isCurrentUser ? "accent" : "neutral"}
                          size="sm"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-ink">
                            {member.user.name}{" "}
                            {isCurrentUser && (
                              <span className="text-xs text-accent">(Tú)</span>
                            )}
                          </p>
                          <p className="truncate text-xs text-ink-muted">
                            {member.user.email}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <span
                          className={`tabular-money text-xs font-medium ${
                            memberNet > 0
                              ? "text-positive"
                              : memberNet < 0
                                ? "text-negative"
                                : "text-ink-muted"
                          }`}
                        >
                          {memberNet === 0
                            ? "Al día"
                            : `${memberNet > 0 ? "+" : "-"}${formatCents(
                                Math.abs(memberNet),
                                group.currency
                              )}`}
                        </span>
                        <span className="rounded-md border border-border-subtle bg-canvas px-2 py-0.5 text-[11px] text-ink-muted">
                          {member.role === "ADMIN" ? "Admin" : "Miembro"}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>

          <div className="min-w-0 space-y-6 lg:col-span-7">
            <DebtSettlementPanel
              groupId={group.id}
              currency={group.currency}
              currentUserId={session.user.id}
              transfers={suggestedTransfers}
              settlements={settlements}
            />

            <CategoryBreakdownChart
              currency={group.currency}
              expenses={expenses}
            />

            <SubscriptionList
              groupId={group.id}
              currency={group.currency}
              currentUserId={session.user.id}
              subscriptions={subscriptions}
            />

            <ExpenseList
              groupId={group.id}
              currency={group.currency}
              currentUserId={session.user.id}
              expenses={expenses}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

function GroupDetailSkeleton() {
  return (
    <div className="relative z-10 mx-auto max-w-5xl space-y-6 px-6 py-12">
      <div className="h-9 w-64 animate-pulse rounded-lg bg-surface-elevated" />
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="h-24 animate-pulse rounded-2xl border border-border-subtle bg-surface" />
        <div className="h-24 animate-pulse rounded-2xl border border-border-subtle bg-surface" />
        <div className="h-24 animate-pulse rounded-2xl border border-border-subtle bg-surface" />
      </div>
      <div className="h-64 w-full animate-pulse rounded-2xl border border-border-subtle bg-surface" />
    </div>
  );
}

export default function GroupPage({ params }: GroupPageProps) {
  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-canvas">
      <AmbientBackdrop />
      <Suspense fallback={<GroupDetailSkeleton />}>
        <GroupDetailContent params={params} />
      </Suspense>
    </div>
  );
}
