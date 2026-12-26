import { db } from "@/lib/db";

export async function getUserGroups(userId: string) {
  return db.groupMember.findMany({
    where: { userId },
    orderBy: { joinedAt: "desc" },
    include: {
      group: {
        include: {
          _count: {
            select: {
              members: true,
              expenses: true,
              subscriptions: true,
            },
          },
        },
      },
    },
  });
}

export async function getGroupForMember(groupId: string, userId: string) {
  const membership = await db.groupMember.findUnique({
    where: {
      groupId_userId: {
        groupId,
        userId,
      },
    },
    include: {
      group: {
        include: {
          members: {
            orderBy: { joinedAt: "asc" },
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                },
              },
            },
          },
        },
      },
    },
  });

  return membership;
}

export async function getGroupByInviteCode(inviteCode: string) {
  return db.group.findUnique({
    where: { inviteCode: inviteCode.trim().toUpperCase() },
    include: {
      _count: {
        select: { members: true },
      },
    },
  });
}
