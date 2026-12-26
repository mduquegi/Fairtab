"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAuth } from "@/modules/auth/session";
import { createSettlementSchema } from "./schemas";

export async function recordSettlementAction(formData: FormData): Promise<void> {
  const session = await requireAuth();

  const parsed = createSettlementSchema.safeParse({
    groupId: formData.get("groupId"),
    fromUserId: formData.get("fromUserId"),
    toUserId: formData.get("toUserId"),
    amountCents: formData.get("amountCents"),
    note: formData.get("note"),
  });

  if (!parsed.success) return;

  const { groupId, fromUserId, toUserId, amountCents, note } = parsed.data;

  if (fromUserId === toUserId) return;

  const groupMembers = await db.groupMember.findMany({
    where: { groupId },
    select: { userId: true },
  });

  const validIds = new Set(groupMembers.map((m) => m.userId));

  if (
    !validIds.has(session.user.id) ||
    !validIds.has(fromUserId) ||
    !validIds.has(toUserId)
  ) {
    return;
  }

  await db.settlement.create({
    data: {
      groupId,
      fromUserId,
      toUserId,
      amountCents,
      note: note || null,
    },
  });

  revalidatePath(`/groups/${groupId}`);
  revalidatePath("/dashboard");
}

export async function deleteSettlementAction(formData: FormData): Promise<void> {
  const session = await requireAuth();
  const settlementId = String(formData.get("settlementId") ?? "");
  const groupId = String(formData.get("groupId") ?? "");

  if (!settlementId || !groupId) return;

  const membership = await db.groupMember.findUnique({
    where: {
      groupId_userId: {
        groupId,
        userId: session.user.id,
      },
    },
  });

  if (!membership) return;

  await db.settlement.deleteMany({
    where: { id: settlementId, groupId },
  });

  revalidatePath(`/groups/${groupId}`);
  revalidatePath("/dashboard");
}
