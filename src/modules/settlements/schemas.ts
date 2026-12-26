import { z } from "zod";

export const createSettlementSchema = z.object({
  groupId: z.string().min(1, "Grupo inválido."),
  fromUserId: z.string().min(1, "Deudor inválido."),
  toUserId: z.string().min(1, "Acreedor inválido."),
  amountCents: z.coerce
    .number()
    .int("El monto debe ser entero en centavos.")
    .positive("El monto a saldar debe ser mayor a cero."),
  note: z
    .string()
    .trim()
    .max(80, "La nota no puede superar 80 caracteres.")
    .optional()
    .or(z.literal("")),
});
