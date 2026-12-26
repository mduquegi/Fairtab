import { z } from "zod";

export const BILLING_CYCLES = [
  { value: "MONTHLY", label: "Mensual" },
  { value: "YEARLY", label: "Anual" },
] as const;

const cycleValues = ["MONTHLY", "YEARLY"] as const;

export const createSubscriptionSchema = z.object({
  groupId: z.string().min(1, "Grupo inválido."),
  name: z
    .string()
    .trim()
    .min(2, "Escribe el nombre de la suscripción (mínimo 2 caracteres).")
    .max(60, "El nombre no puede superar 60 caracteres."),
  amount: z.string().trim().min(1, "Ingresa el monto de la suscripción."),
  billingCycle: z.enum(cycleValues, {
    message: "Selecciona una frecuencia válida.",
  }),
  billingDay: z.coerce
    .number({ message: "Ingresa un día del mes entre 1 y 31." })
    .int("El día de corte debe ser un número entero.")
    .min(1, "El día de corte debe estar entre 1 y 31.")
    .max(31, "El día de corte debe estar entre 1 y 31."),
  paidById: z.string().min(1, "Selecciona quién inicia pagando."),
  rotatePayer: z.boolean(),
});
