export type CalculatedSplit = {
  userId: string;
  amountCents: number;
};

/**
 * Divide un monto en centavos en partes iguales entre N participantes.
 * Usa rotacion circular (`rotationOffset`, por ejemplo el conteo de gastos previos
 * del grupo) para que el centavo sobrante vaya rotando turno entre los miembros
 * y no recaiga siempre sobre la primera persona de la lista.
 */
export function calculateEqualSplits(
  totalCents: number,
  participantUserIds: string[],
  rotationOffset: number = 0
): CalculatedSplit[] {
  if (!Number.isInteger(totalCents) || totalCents <= 0) {
    throw new Error("El total del gasto debe ser un entero positivo en centavos.");
  }

  const uniqueIds = Array.from(new Set(participantUserIds));

  if (uniqueIds.length === 0) {
    throw new Error("Selecciona al menos un miembro para dividir el gasto.");
  }

  const count = uniqueIds.length;
  const baseShare = Math.floor(totalCents / count);
  const remainder = totalCents % count;
  const safeOffset = ((Math.trunc(rotationOffset) % count) + count) % count;

  return uniqueIds.map((userId, index) => {
    const turnDistance = (index - safeOffset + count) % count;
    const extraCent = turnDistance < remainder ? 1 : 0;

    return {
      userId,
      amountCents: baseShare + extraCent,
    };
  });
}

/**
 * Verifica que una lista de montos exactos sume exactamente el total del gasto.
 */
export function validateExactSplits(
  totalCents: number,
  splits: CalculatedSplit[]
): CalculatedSplit[] {
  if (!Number.isInteger(totalCents) || totalCents <= 0) {
    throw new Error("El total del gasto debe ser mayor a cero.");
  }

  const activeSplits = splits.filter((s) => s.amountCents > 0);

  if (activeSplits.length === 0) {
    throw new Error("Asigna un monto mayor a cero a por lo menos un miembro.");
  }

  for (const split of splits) {
    if (!Number.isInteger(split.amountCents) || split.amountCents < 0) {
      throw new Error("Ninguna parte de la división puede ser negativa.");
    }
  }

  const sumCents = activeSplits.reduce((acc, s) => acc + s.amountCents, 0);

  if (sumCents !== totalCents) {
    const diff = Math.abs(totalCents - sumCents) / 100;
    const direction = sumCents < totalCents ? "faltan" : "sobran";
    throw new Error(
      `La suma de las partes no cuadra con el total (${direction} ${diff.toFixed(2)}).`
    );
  }

  return activeSplits;
}
