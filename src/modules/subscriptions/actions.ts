"use server";

import { revalidatePath } from "next/cache";
import { parseAmountToCents } from "@/lib/currency";
import { db } from "@/lib/db";
import { requireAuth } from "@/modules/auth/session";
import { calculateEqualSplits } from "@/modules/expenses/split-math";
import { createSubscriptionSchema } from "./schemas";

export type SubscriptionActionState = {
  error?: string;
  success?: boolean;
};

/**
 * Construye una fecha UTC segura ajustando el dia maximo del mes
 * (por ejemplo, dia 31 en febrero se ajusta automaticamente a 28 o 29).
 */
function buildBillingDateUtc(year: number, monthIndex: number, billingDay: number): Date {
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const clampedDay = Math.min(billingDay, daysInMonth);
  return new Date(Date.UTC(year, monthIndex, clampedDay, 12, 0, 0));
}

function computeInitialBillingDate(billingDay: number): Date {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();
  const today = now.getUTCDate();

  if (billingDay >= today) {
    return buildBillingDateUtc(year, month, billingDay);
  }
  return buildBillingDateUtc(year, month + 1, billingDay);
}

function advanceBillingDate(
  currentDate: Date,
  billingCycle: "MONTHLY" | "YEARLY",
  billingDay: number
): Date {
  const year = currentDate.getUTCFullYear();
  const month = currentDate.getUTCMonth();

  if (billingCycle === "YEARLY") {
    return buildBillingDateUtc(year + 1, month, billingDay);
  }
  return buildBillingDateUtc(year, month + 1, billingDay);
}

export async function createSubscriptionAction(
  _prevState: SubscriptionActionState,
  formData: FormData
): Promise<SubscriptionActionState> {
  const session = await requireAuth();

  const parsed = createSubscriptionSchema.safeParse({
    groupId: formData.get("groupId"),
    name: formData.get("name"),
    amount: formData.get("amount"),
    billingCycle: formData.get("billingCycle"),
    billingDay: formData.get("billingDay"),
    paidById: formData.get("paidById"),
    rotatePayer: formData.get("rotatePayer") === "on",
  });

  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ?? "Revisa los datos de la suscripción.",
    };
  }

  const { groupId, name, amount, billingCycle, billingDay, paidById, rotatePayer } =
    parsed.data;

  let amountCents: number;
  try {
    amountCents = parseAmountToCents(amount);
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Monto inválido.",
    };
  }

  const groupMembers = await db.groupMember.findMany({
    where: { groupId },
    select: { userId: true },
  });

  const validIds = new Set(groupMembers.map((m) => m.userId));

  if (!validIds.has(session.user.id)) {
    return { error: "No perteneces a este grupo." };
  }

  if (!validIds.has(paidById)) {
    return { error: "El responsable del pago debe pertenecer al grupo." };
  }

  await db.subscription.create({
    data: {
      groupId,
      paidById,
      name,
      amountCents,
      billingCycle,
      billingDay,
      rotatePayer,
      nextBillingDate: computeInitialBillingDate(billingDay),
    },
  });

  revalidatePath(`/groups/${groupId}`);
  revalidatePath("/dashboard");
  return { success: true };
}

/**
 * Genera el gasto real (Expense + ExpenseSplits) para el ciclo actual de la suscripcion,
 * avanza la fecha al siguiente corte y, si `rotatePayer` esta activo, pasa el turno
 * de pago automaticamente al siguiente miembro del grupo.
 */
export async function recordSubscriptionChargeAction(
  formData: FormData
): Promise<void> {
  const session = await requireAuth();
  const subscriptionId = String(formData.get("subscriptionId") ?? "");
  const groupId = String(formData.get("groupId") ?? "");

  if (!subscriptionId || !groupId) return;

  await db.$transaction(async (tx) => {
    const groupMembers = await tx.groupMember.findMany({
      where: { groupId },
      orderBy: { joinedAt: "asc" },
      select: { userId: true },
    });

    const memberIds = groupMembers.map((m) => m.userId);
    if (!memberIds.includes(session.user.id) || memberIds.length === 0) {
      return;
    }

    const subscription = await tx.subscription.findFirst({
      where: { id: subscriptionId, groupId, isActive: true },
    });

    if (!subscription) return;

    const previousExpensesCount = await tx.expense.count({
      where: { groupId },
    });

    const splits = calculateEqualSplits(
      subscription.amountCents,
      memberIds,
      previousExpensesCount
    );

    const cycleMonthLabel = new Intl.DateTimeFormat("es-CO", {
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }).format(subscription.nextBillingDate);

    await tx.expense.create({
      data: {
        groupId,
        paidById: subscription.paidById,
        subscriptionId: subscription.id,
        title: `${subscription.name} (${cycleMonthLabel})`,
        category: "SUBSCRIPTION",
        amountCents: subscription.amountCents,
        splitType: "EQUAL",
        expenseDate: new Date(),
        splits: {
          create: splits.map((s) => ({
            userId: s.userId,
            amountCents: s.amountCents,
          })),
        },
      },
    });

    let nextPayerId = subscription.paidById;
    if (subscription.rotatePayer && memberIds.length > 1) {
      const currentIndex = memberIds.indexOf(subscription.paidById);
      const nextIndex =
        currentIndex === -1 ? 0 : (currentIndex + 1) % memberIds.length;
      nextPayerId = memberIds[nextIndex];
    }

    const nextDate = advanceBillingDate(
      subscription.nextBillingDate,
      subscription.billingCycle,
      subscription.billingDay
    );

    await tx.subscription.update({
      where: { id: subscription.id },
      data: {
        paidById: nextPayerId,
        nextBillingDate: nextDate,
      },
    });
  });

  revalidatePath(`/groups/${groupId}`);
  revalidatePath("/dashboard");
}

export async function deleteSubscriptionAction(formData: FormData): Promise<void> {
  const session = await requireAuth();
  const subscriptionId = String(formData.get("subscriptionId") ?? "");
  const groupId = String(formData.get("groupId") ?? "");

  if (!subscriptionId || !groupId) return;

  const membership = await db.groupMember.findUnique({
    where: {
      groupId_userId: {
        groupId,
        userId: session.user.id,
      },
    },
  });

  if (!membership) return;

  await db.subscription.deleteMany({
    where: { id: subscriptionId, groupId },
  });

  revalidatePath(`/groups/${groupId}`);
  revalidatePath("/dashboard");
}
