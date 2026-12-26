export type BalanceMemberInput = {
  userId: string;
  name: string;
};

export type BalanceExpenseInput = {
  paidById: string;
  amountCents: number;
  splits: {
    userId: string;
    amountCents: number;
  }[];
};

export type BalanceSettlementInput = {
  fromUserId: string;
  toUserId: string;
  amountCents: number;
};

export type MemberBalance = {
  userId: string;
  name: string;
  netCents: number;
};

export type SuggestedTransfer = {
  fromUserId: string;
  fromName: string;
  toUserId: string;
  toName: string;
  amountCents: number;
};

/**
 * Calcula el Balance Neto de cada integrante del grupo aplicando la formula contable:
 * Balance = (Pagado en Gastos) - (Consumido en Splits) + (Pagos enviados) - (Pagos recibidos)
 * - Positivo (> 0): Al miembro LE DEBEN dinero.
 * - Negativo (< 0): El miembro DEBE dinero.
 * - Cero (0): Esta al dia.
 */
export function calculateMemberBalances(
  members: BalanceMemberInput[],
  expenses: BalanceExpenseInput[],
  settlements: BalanceSettlementInput[]
): MemberBalance[] {
  const netByUser = new Map<string, number>();
  const nameByUser = new Map<string, string>();

  for (const member of members) {
    netByUser.set(member.userId, 0);
    nameByUser.set(member.userId, member.name);
  }

  for (const expense of expenses) {
    netByUser.set(
      expense.paidById,
      (netByUser.get(expense.paidById) ?? 0) + expense.amountCents
    );

    for (const split of expense.splits) {
      netByUser.set(
        split.userId,
        (netByUser.get(split.userId) ?? 0) - split.amountCents
      );
    }
  }

  for (const settlement of settlements) {
    // Quien envia una transferencia reduce su deuda (sube su balance hacia 0)
    netByUser.set(
      settlement.fromUserId,
      (netByUser.get(settlement.fromUserId) ?? 0) + settlement.amountCents
    );
    // Quien recibe la transferencia ya cobro lo que le debian (baja su saldo pendiente hacia 0)
    netByUser.set(
      settlement.toUserId,
      (netByUser.get(settlement.toUserId) ?? 0) - settlement.amountCents
    );
  }

  return Array.from(netByUser.entries()).map(([userId, netCents]) => ({
    userId,
    name: nameByUser.get(userId) ?? "Miembro",
    netCents,
  }));
}

/**
 * Algoritmo voraz (Greedy Matching) de simplificacion de deudas:
 * Empareja al mayor deudor con el mayor acreedor para minimizar el numero
 * de transferencias necesarias para dejar a todo el grupo en $0.
 */
export function simplifyDebts(balances: MemberBalance[]): SuggestedTransfer[] {
  const debtors = balances
    .filter((b) => b.netCents < 0)
    .map((b) => ({
      userId: b.userId,
      name: b.name,
      remainingCents: Math.abs(b.netCents),
    }))
    .sort((a, b) => b.remainingCents - a.remainingCents);

  const creditors = balances
    .filter((b) => b.netCents > 0)
    .map((b) => ({
      userId: b.userId,
      name: b.name,
      remainingCents: b.netCents,
    }))
    .sort((a, b) => b.remainingCents - a.remainingCents);

  const transfers: SuggestedTransfer[] = [];
  let d = 0;
  let c = 0;

  while (d < debtors.length && c < creditors.length) {
    const debtor = debtors[d];
    const creditor = creditors[c];
    const amountCents = Math.min(debtor.remainingCents, creditor.remainingCents);

    if (amountCents > 0) {
      transfers.push({
        fromUserId: debtor.userId,
        fromName: debtor.name,
        toUserId: creditor.userId,
        toName: creditor.name,
        amountCents,
      });
    }

    debtor.remainingCents -= amountCents;
    creditor.remainingCents -= amountCents;

    if (debtor.remainingCents === 0) d++;
    if (creditor.remainingCents === 0) c++;
  }

  return transfers;
}
