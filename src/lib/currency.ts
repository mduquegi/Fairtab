const CURRENCY_LOCALES: Record<string, string> = {
  COP: "es-CO",
  MXN: "es-MX",
  EUR: "es-ES",
  USD: "en-US",
};

/**
 * Convierte un texto escrito por el usuario (ej. "26900", "19.99" o "19,99")
 * a un entero exacto en centavos SIN usar multiplicacion de punto flotante.
 * Evita bugs clasicos como 19.99 * 100 = 1998.9999999999998.
 */
export function parseAmountToCents(rawInput: string): number {
  const normalized = rawInput.trim().replace(",", ".");

  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
    throw new Error(
      "Ingresa un monto válido (por ejemplo: 26900 o 15.50, máximo 2 decimales)."
    );
  }

  const [wholePart, decimalPart = ""] = normalized.split(".");
  const whole = Number(wholePart);
  const cents = Number(decimalPart.padEnd(2, "0"));

  const totalCents = whole * 100 + cents;

  if (!Number.isSafeInteger(totalCents) || totalCents <= 0) {
    throw new Error("El monto debe ser mayor a cero.");
  }

  return totalCents;
}

/**
 * Formatea centavos a texto legible segun la moneda del grupo.
 * En COP oculta ".00" cuando el numero es cerrado (ej. $ 26.900),
 * pero muestra los centavos si una division fue inexacta (ej. $ 8.966,67).
 */
export function formatCents(amountCents: number, currency: string = "USD"): string {
  const locale = CURRENCY_LOCALES[currency] ?? "es-CO";
  const hasCentsRemainder = amountCents % 100 !== 0;
  const minFractionDigits = currency === "COP" && !hasCentsRemainder ? 0 : 2;

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: minFractionDigits,
    maximumFractionDigits: 2,
  }).format(amountCents / 100);
}
