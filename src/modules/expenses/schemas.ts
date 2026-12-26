import { z } from "zod";

export const EXPENSE_CATEGORIES = [
  { value: "SUBSCRIPTION", label: "Suscripción" },
  { value: "FOOD", label: "Comida y mercado" },
  { value: "HOUSING", label: "Vivienda" },
  { value: "UTILITIES", label: "Servicios" },
  { value: "ENTERTAINMENT", label: "Entretenimiento" },
  { value: "OTHER", label: "Otros" },
] as const;

export const CATEGORY_LABELS: Record<string, string> = Object.fromEntries(
  EXPENSE_CATEGORIES.map((c) => [c.value, c.label])
);

const categoryValues = [
  "HOUSING",
  "FOOD",
  "SUBSCRIPTION",
  "ENTERTAINMENT",
  "UTILITIES",
  "OTHER",
] as const;

const splitTypeValues = ["EQUAL", "EXACT"] as const;

export const createExpenseSchema = z.object({
  groupId: z.string().min(1, "Grupo inválido."),
  title: z
    .string()
    .trim()
    .min(2, "Escribe una descripción corta del gasto (mínimo 2 caracteres).")
    .max(80, "La descripción no puede superar 80 caracteres."),
  amount: z.string().trim().min(1, "Ingresa el monto del gasto."),
  category: z.enum(categoryValues, {
    message: "Selecciona una categoría válida.",
  }),
  paidById: z.string().min(1, "Selecciona quién pagó el gasto."),
  splitType: z.enum(splitTypeValues, {
    message: "Selecciona un método de división válido.",
  }),
  expenseDate: z.string().min(1, "Selecciona la fecha del gasto."),
});
