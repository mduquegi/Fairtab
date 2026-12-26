import { z } from "zod";

export const SUPPORTED_CURRENCIES = [
  { code: "COP", label: "COP — Peso colombiano" },
  { code: "USD", label: "USD — Dólar estadounidense" },
  { code: "MXN", label: "MXN — Peso mexicano" },
  { code: "EUR", label: "EUR — Euro" },
] as const;

const currencyCodes = ["COP", "USD", "MXN", "EUR"] as const;

export const createGroupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "El nombre del grupo debe tener al menos 2 caracteres.")
    .max(60, "El nombre del grupo no puede superar 60 caracteres."),
  description: z
    .string()
    .trim()
    .max(140, "La descripción no puede superar 140 caracteres.")
    .optional()
    .or(z.literal("")),
  currency: z.enum(currencyCodes, {
    message: "Selecciona una moneda válida.",
  }),
});

export const joinGroupSchema = z.object({
  inviteCode: z
    .string()
    .trim()
    .toUpperCase()
    .min(4, "Ingresa un código de invitación válido.")
    .max(20, "El código ingresado es demasiado largo."),
});

export const updateGroupSchema = z.object({
  groupId: z.string().min(1, "Grupo inválido."),
  name: z
    .string()
    .trim()
    .min(2, "El nombre del grupo debe tener al menos 2 caracteres.")
    .max(60, "El nombre del grupo no puede superar 60 caracteres."),
  description: z
    .string()
    .trim()
    .max(140, "La descripción no puede superar 140 caracteres.")
    .optional()
    .or(z.literal("")),
  currency: z
    .enum(currencyCodes, {
      message: "Selecciona una moneda válida.",
    })
    .optional(),
});
