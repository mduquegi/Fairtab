"use server";

import { createHmac } from "crypto";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { calculateEqualSplits } from "@/modules/expenses/split-math";
import { auth } from "./server";

const DEMO_MAIN_USER = {
  name: "Invitado Demo",
  email: "demo@fairtab.local",
};

const DEMO_COMPANIONS = [
  {
    name: "Mateo Restrepo",
    email: "mateo.demo@fairtab.local",
  },
  {
    name: "Valentina Gómez",
    email: "valentina.demo@fairtab.local",
  },
];

const DEMO_INVITE_CODE = "FT-DEMO01";

function getDemoPassword(): string {
  const secret = process.env.BETTER_AUTH_SECRET ?? "fairtab-demo-fallback-key";
  return createHmac("sha256", secret)
    .update("fairtab-recruiter-demo-v1")
    .digest("hex")
    .slice(0, 24);
}

async function ensureDemoDataAndGroup(mainUserId: string): Promise<string> {
  // Aseguramos los dos compañeros ficticios del grupo Demo
  const companionUsers = await Promise.all(
    DEMO_COMPANIONS.map((companion) =>
      db.user.upsert({
        where: { email: companion.email },
        update: { isDemo: true },
        create: {
          name: companion.name,
          email: companion.email,
          emailVerified: true,
          isDemo: true,
        },
      })
    )
  );

  const allMemberIds = [mainUserId, ...companionUsers.map((u) => u.id)];

  let demoGroup = await db.group.findUnique({
    where: { inviteCode: DEMO_INVITE_CODE },
    include: {
      _count: {
        select: { expenses: true, subscriptions: true },
      },
    },
  });

  if (!demoGroup) {
    demoGroup = await db.group.create({
      data: {
        name: "Apto 402 · Laureles (Demo)",
        description:
          "Grupo de demostración con servicios rotativos, mercado y suscripciones.",
        currency: "COP",
        inviteCode: DEMO_INVITE_CODE,
        members: {
          create: [
            { userId: mainUserId, role: "ADMIN" },
            { userId: companionUsers[0].id, role: "MEMBER" },
            { userId: companionUsers[1].id, role: "MEMBER" },
          ],
        },
      },
      include: {
        _count: {
          select: { expenses: true, subscriptions: true },
        },
      },
    });
  } else {
    // Aseguramos que los 3 miembros sigan vinculados
    for (let i = 0; i < allMemberIds.length; i++) {
      await db.groupMember.upsert({
        where: {
          groupId_userId: {
            groupId: demoGroup.id,
            userId: allMemberIds[i],
          },
        },
        update: {},
        create: {
          groupId: demoGroup.id,
          userId: allMemberIds[i],
          role: i === 0 ? "ADMIN" : "MEMBER",
        },
      });
    }
  }

  // Si el grupo Demo esta vacio (recien creado o alguien borro todos los registros), sembramos datos realistas
  if (demoGroup._count.expenses === 0) {
    const groupId = demoGroup.id;
    const [invitadoId, mateoId, valentinaId] = allMemberIds;

    const now = new Date();
    const nextMonth = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 15, 12, 0, 0)
    );

    if (demoGroup._count.subscriptions === 0) {
      await db.subscription.createMany({
        data: [
          {
            groupId,
            paidById: mateoId,
            name: "Internet Fibra 600 Mbps",
            amountCents: 11990000, // $ 119.900 COP
            billingCycle: "MONTHLY",
            billingDay: 15,
            rotatePayer: true,
            nextBillingDate: nextMonth,
          },
          {
            groupId,
            paidById: invitadoId,
            name: "Spotify Plan Familiar",
            amountCents: 2690000, // $ 26.900 COP
            billingCycle: "MONTHLY",
            billingDay: 5,
            rotatePayer: false,
            nextBillingDate: nextMonth,
          },
        ],
      });
    }

    const sampleExpenses = [
      {
        title: "Arriendo y administración",
        category: "HOUSING" as const,
        amountCents: 180000000, // $ 1.800.000
        paidById: invitadoId,
        daysAgo: 12,
      },
      {
        title: "Mercado quincenal",
        category: "FOOD" as const,
        amountCents: 46500000, // $ 465.000
        paidById: mateoId,
        daysAgo: 8,
      },
      {
        title: "Factura Energía + Agua",
        category: "UTILITIES" as const,
        amountCents: 28400000, // $ 284.000
        paidById: valentinaId,
        daysAgo: 5,
      },
      {
        title: "Noche de pizzas y cine",
        category: "ENTERTAINMENT" as const,
        amountCents: 13500000, // $ 135.000
        paidById: invitadoId,
        daysAgo: 2,
      },
      {
        title: "Spotify Plan Familiar",
        category: "SUBSCRIPTION" as const,
        amountCents: 2690000, // $ 26.900 (inexacto entre 3 -> prueba Round-Robin!)
        paidById: invitadoId,
        daysAgo: 1,
      },
    ];

    await db.$transaction(async (tx) => {
      for (let idx = 0; idx < sampleExpenses.length; idx++) {
        const item = sampleExpenses[idx];
        const splits = calculateEqualSplits(item.amountCents, allMemberIds, idx);
        const date = new Date(Date.now() - item.daysAgo * 86_400_000);

        await tx.expense.create({
          data: {
            groupId,
            paidById: item.paidById,
            title: item.title,
            category: item.category,
            amountCents: item.amountCents,
            splitType: "EQUAL",
            expenseDate: date,
            splits: {
              create: splits.map((s) => ({
                userId: s.userId,
                amountCents: s.amountCents,
              })),
            },
          },
        });
      }

      await tx.settlement.create({
        data: {
          groupId,
          fromUserId: valentinaId,
          toUserId: invitadoId,
          amountCents: 25000000, // $ 250.000 abono previo por Nequi
          note: "Abono por Nequi",
        },
      });
    });
  }

  return demoGroup.id;
}

export async function enterDemoModeAction(): Promise<void> {
  const password = getDemoPassword();

  const existingDemoUser = await db.user.findUnique({
    where: { email: DEMO_MAIN_USER.email },
  });

  if (!existingDemoUser) {
    await auth.api.signUpEmail({
      body: {
        name: DEMO_MAIN_USER.name,
        email: DEMO_MAIN_USER.email,
        password,
      },
    });

    await db.user.update({
      where: { email: DEMO_MAIN_USER.email },
      data: { isDemo: true, emailVerified: true },
    });
  } else {
    await auth.api.signInEmail({
      body: {
        email: DEMO_MAIN_USER.email,
        password,
      },
    });
  }

  const demoUser = await db.user.findUniqueOrThrow({
    where: { email: DEMO_MAIN_USER.email },
  });

  const demoGroupId = await ensureDemoDataAndGroup(demoUser.id);
  redirect(`/groups/${demoGroupId}`);
}
