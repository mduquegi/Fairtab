import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SignOutButton } from "@/modules/auth/components/sign-out-button";
import { requireAuth } from "@/modules/auth/session";
import { ExpenseList } from "@/modules/expenses/components/expense-list";
import { getGroupExpenses } from "@/modules/expenses/queries";
import { EditGroupPanel } from "@/modules/groups/components/edit-group-panel";
import { GroupActionTabs } from "@/modules/groups/components/group-action-tabs";
import { InviteCard } from "@/modules/groups/components/invite-card";
import { getGroupForMember } from "@/modules/groups/queries";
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
  const [expenses, subscriptions] = await Promise.all([
    getGroupExpenses(group.id),
    getGroupSubscriptions(group.id),
  ]);

  const memberOptions = group.members.map((m) => ({
    id: m.user.id,
    name: m.user.name,
  }));

  return (
    <>
      <header className="border-b border-border-subtle bg-surface/60">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="text-sm font-medium text-ink-muted transition-colors hover:text-ink"
            >
              Mis grupos
            </Link>
            <span className="text-border-subtle">/</span>
            <span className="text-sm font-semibold text-accent">
              {group.name}
            </span>
          </div>

          <SignOutButton />
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-8 px-6 py-10">
        <EditGroupPanel
          groupId={group.id}
          initialName={group.name}
          initialDescription={group.description}
          initialCurrency={group.currency}
          isAdmin={membership.role === "ADMIN"}
          hasMovements={expenses.length > 0 || subscriptions.length > 0}
        />

        <InviteCard inviteCode={group.inviteCode} />

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <GroupActionTabs
              groupId={group.id}
              currency={group.currency}
              currentUserId={session.user.id}
              members={memberOptions}
            />

            <section className="rounded-2xl border border-border-subtle bg-surface p-6">
              <h2 className="text-base font-semibold text-ink">
                Miembros ({group.members.length})
              </h2>
              <ul className="mt-4 divide-y divide-border-subtle">
                {group.members.map((member) => {
                  const isCurrentUser = member.user.id === session.user.id;
                  return (
                    <li
                      key={member.id}
                      className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
                    >
                      <div>
                        <p className="text-sm font-medium text-ink">
                          {member.user.name}{" "}
                          {isCurrentUser && (
                            <span className="text-xs text-accent">(Tú)</span>
                          )}
                        </p>
                        <p className="text-xs text-ink-muted">
                          {member.user.email}
                        </p>
                      </div>

                      <span className="rounded-md border border-border-subtle bg-canvas px-2.5 py-1 text-xs text-ink-muted">
                        {member.role === "ADMIN" ? "Admin" : "Miembro"}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>

          <div className="space-y-6 lg:col-span-7">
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
    </>
  );
}

function GroupDetailSkeleton() {
  return (
    <div className="mx-auto max-w-5xl space-y-6 px-6 py-12">
      <div className="h-9 w-64 animate-pulse rounded-lg bg-surface-elevated" />
      <div className="h-24 w-full animate-pulse rounded-2xl border border-border-subtle bg-surface" />
      <div className="h-64 w-full animate-pulse rounded-2xl border border-border-subtle bg-surface" />
    </div>
  );
}

export default function GroupPage({ params }: GroupPageProps) {
  return (
    <div className="min-h-screen bg-canvas">
      <Suspense fallback={<GroupDetailSkeleton />}>
        <GroupDetailContent params={params} />
      </Suspense>
    </div>
  );
}
