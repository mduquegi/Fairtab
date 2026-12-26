import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  calculateMemberBalances,
  simplifyDebts,
} from "../balance-math.ts";

describe("Motor de Balances y Simplificacion de Deudas — FairTab", () => {
  it("compensa turnos rotativos iguales y deja solo la diferencia pendiente", () => {
    const members = [
      { userId: "mariana", name: "Mariana" },
      { userId: "magdalena", name: "Magdalena" },
    ];

    // Exactamente el caso real del grupo Apartamento:
    // Luz ene ($150.000 paga Mariana), Luz feb ($150.000 paga Magdalena), Spotify ($24.500 paga Mariana)
    const expenses = [
      {
        paidById: "mariana",
        amountCents: 15000000,
        splits: [
          { userId: "mariana", amountCents: 7500000 },
          { userId: "magdalena", amountCents: 7500000 },
        ],
      },
      {
        paidById: "magdalena",
        amountCents: 15000000,
        splits: [
          { userId: "mariana", amountCents: 7500000 },
          { userId: "magdalena", amountCents: 7500000 },
        ],
      },
      {
        paidById: "mariana",
        amountCents: 2450000,
        splits: [
          { userId: "mariana", amountCents: 1225000 },
          { userId: "magdalena", amountCents: 1225000 },
        ],
      },
    ];

    const balances = calculateMemberBalances(members, expenses, []);
    const transfers = simplifyDebts(balances);

    assert.equal(transfers.length, 1);
    assert.deepEqual(transfers[0], {
      fromUserId: "magdalena",
      fromName: "Magdalena",
      toUserId: "mariana",
      toName: "Mariana",
      amountCents: 1225000, // $ 12.250 COP
    });
  });

  it("simplifica deudas en cadena (Ana -> Luis -> Marta pasa a Ana -> Marta)", () => {
    const members = [
      { userId: "ana", name: "Ana" },
      { userId: "luis", name: "Luis" },
      { userId: "marta", name: "Marta" },
    ];

    // Luis pago $20 por Ana (Ana debe $10 a Luis), y Marta pago $20 por Luis (Luis debe $10 a Marta)
    const expenses = [
      {
        paidById: "luis",
        amountCents: 2000,
        splits: [
          { userId: "ana", amountCents: 1000 },
          { userId: "luis", amountCents: 1000 },
        ],
      },
      {
        paidById: "marta",
        amountCents: 2000,
        splits: [
          { userId: "luis", amountCents: 1000 },
          { userId: "marta", amountCents: 1000 },
        ],
      },
    ];

    const balances = calculateMemberBalances(members, expenses, []);
    const transfers = simplifyDebts(balances);

    // Luis queda en 0, y Ana le paga $10 directo a Marta en 1 sola transferencia
    assert.equal(transfers.length, 1);
    assert.equal(transfers[0].fromUserId, "ana");
    assert.equal(transfers[0].toUserId, "marta");
    assert.equal(transfers[0].amountCents, 1000);
  });

  it("deja el balance en cero despues de registrar una liquidacion (Settlement)", () => {
    const members = [
      { userId: "ana", name: "Ana" },
      { userId: "marta", name: "Marta" },
    ];

    const expenses = [
      {
        paidById: "marta",
        amountCents: 4000,
        splits: [
          { userId: "ana", amountCents: 2000 },
          { userId: "marta", amountCents: 2000 },
        ],
      },
    ];

    const settlements = [
      {
        fromUserId: "ana",
        toUserId: "marta",
        amountCents: 2000,
      },
    ];

    const balances = calculateMemberBalances(members, expenses, settlements);
    const transfers = simplifyDebts(balances);

    assert.equal(transfers.length, 0);
  });
});
