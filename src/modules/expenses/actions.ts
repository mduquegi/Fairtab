"use server";

import { revalidatePath } from "next/cache";
import { parseAmountToCents } from "@/lib/currency";
import { db } from "@/lib/db";
import { requireAuth } from "@/modules/auth/session";
import { createExpenseSchema } from "./schemas";
import {
  calculateEqualSplits,
  validateExactSplits,
  type CalculatedSplit,
} from "./split-math";

export type ExpenseActionState = {
  error?: string;
  success?: boolean;
};

export async function createExpenseAction(
  _prevState: ExpenseActionState,
  formData: FormData
): Promise<ExpenseActionState> {
  const session = await requireAuth();

  const parsed = createExpenseSchema.safeParse({
    groupId: formData.get("groupId"),
    title: formData.get("title"),
    amount: formData.get("amount"),
    category: formData.get("category"),
    paidById: formData.get("paidById"),
    splitType: formData.get("splitType"),
    expenseDate: formData.get("expenseDate"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Revisa los datos del gasto.",
    };
  }

  const { groupId, title, amount, category, paidById, splitType, expenseDate } =
    parsed.data;

  let totalCents: number;
  try {
    totalCents = parseAmountToCents(amount);
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Monto inválido.",
    };
  }

  const parsedDate = new Date(`${expenseDate}T12:00:00.000Z`);
  if (Number.isNaN(parsedDate.getTime())) {
    return { error: "La fecha ingresada no es válida." };
  }

  // Verificamos que los miembros pertenezcan realmente a este grupo
  const groupMembers = await db.groupMember.findMany({
    where: { groupId },
    orderBy: { joinedAt: "asc" },
    select: { userId: true },
  });

  const validMemberIds = new Set(groupMembers.map((m) => m.userId));

  if (!validMemberIds.has(session.user.id)) {
    return { error: "No tienes permiso para registrar gastos en este grupo." };
  }

  if (!validMemberIds.has(paidById)) {
    return { error: "La persona que pagó debe pertenecer al grupo." };
  }

  try {
    // Transaccion atomica (ADR-02): se guarda el gasto y todas sus divisiones juntas o nada
    await db.$transaction(async (tx) => {
      let splitsToCreate: CalculatedSplit[];

      if (splitType === "EQUAL") {
        const selectedIds = formData
          .getAll("participants")
          .map((val) => String(val))
          .filter((id) => validMemberIds.has(id));

        // Ordenamos segun joinedAt del grupo para que la rotacion Round-Robin sea consistente
        const orderedParticipants = groupMembers
          .map((m) => m.userId)
          .filter((id) => selectedIds.includes(id));

        const previousExpensesCount = await tx.expense.count({
          where: { groupId },
        });

        splitsToCreate = calculateEqualSplits(
          totalCents,
          orderedParticipants,
          previousExpensesCount
        );
      } else {
        const exactInputs: CalculatedSplit[] = [];

        for (const member of groupMembers) {
          const rawShare = String(
            formData.get(`exact_${member.userId}`) ?? ""
          ).trim();

          if (!rawShare || rawShare === "0") {
            exactInputs.push({ userId: member.userId, amountCents: 0 });
          } else {
            exactInputs.push({
              userId: member.userId,
              amountCents: parseAmountToCents(rawShare),
            });
          }
        }

        splitsToCreate = validateExactSplits(totalCents, exactInputs);
      }

      await tx.expense.create({
        data: {
          groupId,
          paidById,
          title,
          category,
          amountCents: totalCents,
          splitType,
          expenseDate: parsedDate,
          splits: {
            create: splitsToCreate.map((split) => ({
              userId: split.userId,
              amountCents: split.amountCents,
            })),
          },
        },
      });
    });
  } catch (err) {
    return {
      error:
        err instanceof Error
          ? err.message
          : "No se pudo guardar el gasto. Intenta de nuevo.",
    };
  }

  revalidatePath(`/groups/${groupId}`);
  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteExpenseAction(formData: FormData): Promise<void> {
  const session = await requireAuth();
  const expenseId = String(formData.get("expenseId") ?? "");
  const groupId = String(formData.get("groupId") ?? "");

  if (!expenseId || !groupId) return;

  const membership = await db.groupMember.findUnique({
    where: {
      groupId_userId: {
        groupId,
        userId: session.user.id,
      },
    },
  });

  if (!membership) return;

  await db.expense.deleteMany({
    where: {
      id: expenseId,
      groupId,
    },
  });

  revalidatePath(`/groups/${groupId}`);
  revalidatePath("/dashboard");
}
