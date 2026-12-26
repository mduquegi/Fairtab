import { db } from "@/lib/db";

export async function getGroupSettlements(groupId: string) {
  return db.settlement.findMany({
    where: { groupId },
    orderBy: { paidAt: "desc" },
    include: {
      fromUser: {
        select: {
          id: true,
          name: true,
        },
      },
      toUser: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });
}
