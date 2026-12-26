import { db } from "@/lib/db";

export async function getGroupExpenses(groupId: string) {
  return db.expense.findMany({
    where: { groupId },
    orderBy: [{ expenseDate: "desc" }, { createdAt: "desc" }],
    include: {
      paidBy: {
        select: {
          id: true,
          name: true,
        },
      },
      subscription: {
        select: {
          id: true,
          name: true,
        },
      },
      splits: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
  });
}
