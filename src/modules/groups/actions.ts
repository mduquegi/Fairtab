"use server";

import { randomBytes } from "crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireAuth } from "@/modules/auth/session";
import {
  createGroupSchema,
  joinGroupSchema,
  updateGroupSchema,
} from "./schemas";

export type GroupActionState = {
  error?: string;
  success?: boolean;
};

const INVITE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generateInviteCode(): string {
  const bytes = randomBytes(6);
  let suffix = "";
  for (let i = 0; i < 6; i++) {
    suffix += INVITE_ALPHABET[bytes[i] % INVITE_ALPHABET.length];
  }
  return `FT-${suffix}`;
}

export async function createGroupAction(
  _prevState: GroupActionState,
  formData: FormData
): Promise<GroupActionState> {
  const session = await requireAuth();

  const parsed = createGroupSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    currency: formData.get("currency"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Revisa los datos del grupo.",
    };
  }

  let inviteCode = generateInviteCode();
  const existingCode = await db.group.findUnique({ where: { inviteCode } });
  if (existingCode) {
    inviteCode = generateInviteCode();
  }

  // Crea el grupo y asigna al creador como ADMIN en una sola operacion atomica
  const createdGroup = await db.group.create({
    data: {
      name: parsed.data.name,
      description: parsed.data.description || null,
      currency: parsed.data.currency,
      inviteCode,
      members: {
        create: {
          userId: session.user.id,
          role: "ADMIN",
        },
      },
    },
  });

  revalidatePath("/dashboard");
  redirect(`/groups/${createdGroup.id}`);
}

export async function joinGroupByCodeAction(
  _prevState: GroupActionState,
  formData: FormData
): Promise<GroupActionState> {
  const session = await requireAuth();

  const parsed = joinGroupSchema.safeParse({
    inviteCode: formData.get("inviteCode"),
  });

  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ?? "Ingresa un código de invitación.",
    };
  }

  const group = await db.group.findUnique({
    where: { inviteCode: parsed.data.inviteCode },
  });

  if (!group) {
    return {
      error: "No encontramos ningún grupo con ese código de invitación.",
    };
  }

  // upsert evita error si el usuario ya pertenecia al grupo: simplemente lo lleva alli
  await db.groupMember.upsert({
    where: {
      groupId_userId: {
        groupId: group.id,
        userId: session.user.id,
      },
    },
    update: {},
    create: {
      groupId: group.id,
      userId: session.user.id,
      role: "MEMBER",
    },
  });

  revalidatePath("/dashboard");
  revalidatePath(`/groups/${group.id}`);
  redirect(`/groups/${group.id}`);
}

export async function updateGroupAction(
  _prevState: GroupActionState,
  formData: FormData
): Promise<GroupActionState> {
  const session = await requireAuth();

  const rawCurrency = formData.get("currency");
  const parsed = updateGroupSchema.safeParse({
    groupId: formData.get("groupId"),
    name: formData.get("name"),
    description: formData.get("description"),
    currency: rawCurrency ? String(rawCurrency) : undefined,
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Revisa los datos del grupo.",
    };
  }

  const { groupId, name, description, currency } = parsed.data;

  const membership = await db.groupMember.findUnique({
    where: {
      groupId_userId: {
        groupId,
        userId: session.user.id,
      },
    },
    include: {
      group: {
        include: {
          _count: {
            select: {
              expenses: true,
              subscriptions: true,
              settlements: true,
            },
          },
        },
      },
    },
  });

  if (!membership || membership.role !== "ADMIN") {
    return {
      error: "Solo quien administra el grupo puede editar sus especificaciones.",
    };
  }

  const hasFinancialMovements =
    membership.group._count.expenses > 0 ||
    membership.group._count.subscriptions > 0 ||
    membership.group._count.settlements > 0;

  await db.group.update({
    where: { id: groupId },
    data: {
      name,
      description: description || null,
      ...(currency && !hasFinancialMovements ? { currency } : {}),
    },
  });

  revalidatePath(`/groups/${groupId}`);
  revalidatePath("/dashboard");
  return { success: true };
}
