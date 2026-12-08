import { afterAll, describe, expect, it } from "vitest";
import { inTx, sql, type Tx } from "./helpers";

afterAll(() => sql.end());

const allowed = async (tx: Tx, ip: string, max: number) =>
  (await tx`select vote_allowed(${ip}, ${max}) as ok`)[0].ok as boolean;

describe("vote_allowed (límite de votos por IP)", () => {
  it("deja votar hasta el máximo por hora y después corta", () =>
    inTx(async (tx) => {
      for (let i = 0; i < 3; i++)
        expect(await allowed(tx, "203.0.113.7", 3)).toBe(true);
      expect(await allowed(tx, "203.0.113.7", 3)).toBe(false);
      // Otra IP tiene su propio límite.
      expect(await allowed(tx, "203.0.113.8", 3)).toBe(true);
    }));

  it("no guarda la IP, solo un hash", () =>
    inTx(async (tx) => {
      await allowed(tx, "203.0.113.9", 3);
      const rows =
        await tx`select ip_hash from vote_hits where ip_hash like '%203.0.113.9%'`;
      expect(rows).toHaveLength(0);
      const [{ n }] =
        await tx`select count(*)::int as n from vote_hits where ip_hash ~ '^[0-9a-f]{64}$'`;
      expect(n).toBeGreaterThan(0);
    }));
});
