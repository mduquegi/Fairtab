import { db } from "@/lib/db";

export async function getGroupSubscriptions(groupId: string) {
  return db.subscription.findMany({
    where: { groupId },
    orderBy: [{ isActive: "desc" }, { nextBillingDate: "asc" }],
    include: {
      paidBy: {
        select: {
          id: true,
          name: true,
        },
      },
      _count: {
        select: {
          expenses: true,
        },
      },
    },
  });
}
