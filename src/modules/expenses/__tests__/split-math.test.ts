import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseAmountToCents } from "../../../lib/currency.ts";
import {
  calculateEqualSplits,
  validateExactSplits,
} from "../split-math.ts";

describe("Motor matematico en centavos — FairTab", () => {
  it("convierte 19.99 a 1999 centavos sin errores de punto flotante", () => {
    assert.equal(parseAmountToCents("19.99"), 1999);
    assert.equal(parseAmountToCents("19,99"), 1999);
    assert.equal(parseAmountToCents("26900"), 2690000);
  });

  it("reparte el centavo sobrante en divisiones inexactas (1000 / 3)", () => {
    const splits = calculateEqualSplits(1000, ["ana", "luis", "marta"]);

    assert.deepEqual(splits, [
      { userId: "ana", amountCents: 334 },
      { userId: "luis", amountCents: 333 },
      { userId: "marta", amountCents: 333 },
    ]);

    const sum = splits.reduce((acc, s) => acc + s.amountCents, 0);
    assert.equal(sum, 1000);
  });

  it("rota el centavo sobrante mes a mes (Round-Robin) para que nadie pague de mas", () => {
    const members = ["ana", "luis", "marta"];
    const month1 = calculateEqualSplits(1000, members, 0); // +1 a ana
    const month2 = calculateEqualSplits(1000, members, 1); // +1 a luis
    const month3 = calculateEqualSplits(1000, members, 2); // +1 a marta

    assert.equal(month1[0].amountCents, 334);
    assert.equal(month2[1].amountCents, 334);
    assert.equal(month3[2].amountCents, 334);

    // Despues de 3 meses, los tres pagaron exactamente 1000 centavos acumulados cada uno
    const totalAna = month1[0].amountCents + month2[0].amountCents + month3[0].amountCents;
    const totalLuis = month1[1].amountCents + month2[1].amountCents + month3[1].amountCents;
    const totalMarta = month1[2].amountCents + month2[2].amountCents + month3[2].amountCents;

    assert.equal(totalAna, 1000);
    assert.equal(totalLuis, 1000);
    assert.equal(totalMarta, 1000);
  });

  it("divide Spotify Familiar ($26.900 COP) entre 2 o 3 personas cuadrando al centavo", () => {
    const totalSpotify = parseAmountToCents("26900");
    const splits = calculateEqualSplits(totalSpotify, [
      "mariana",
      "magdalena",
      "carlos",
    ]);

    const sum = splits.reduce((acc, s) => acc + s.amountCents, 0);
    assert.equal(sum, totalSpotify);
  });

  it("valida divisiones por montos exactos y detecta descuadres", () => {
    const valid = validateExactSplits(5000, [
      { userId: "mariana", amountCents: 3000 },
      { userId: "magdalena", amountCents: 2000 },
    ]);
    assert.equal(valid.length, 2);

    assert.throws(() => {
      validateExactSplits(5000, [
        { userId: "mariana", amountCents: 2000 },
        { userId: "magdalena", amountCents: 2000 },
      ]);
    }, /faltan 10\.00/);
  });
});
