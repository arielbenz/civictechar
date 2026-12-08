import { afterAll, describe, expect, it } from "vitest";
import { inTx, sql, type Tx } from "./helpers";

afterAll(() => sql.end());

const subscribe = async (tx: Tx, email: string) =>
  (await tx`select subscribe_newsletter(${email}) as token`)[0].token as string;

describe("newsletter", () => {
  it("la suscripción entra sin confirmar, con el mail normalizado", () =>
    inTx(async (tx) => {
      const token = await subscribe(tx, "  Ana@Example.org ");
      const [s] =
        await tx`select email::text, confirmed_at from newsletter_subscribers where unsubscribe_token = ${token}`;
      expect(s).toEqual({ email: "ana@example.org", confirmed_at: null });
    }));

  it("volver a suscribirse estando confirmado no cambia nada", () =>
    inTx(async (tx) => {
      const token = await subscribe(tx, "ana@example.org");
      await tx`update newsletter_subscribers set confirmed_at = now() where unsubscribe_token = ${token}`;
      expect(await subscribe(tx, "ANA@example.org")).toBe(token);
      const [s] =
        await tx`select confirmed_at from newsletter_subscribers where unsubscribe_token = ${token}`;
      expect(s.confirmed_at).not.toBeNull();
    }));

  it("la baja borra el mail y deja solo las fechas", () =>
    inTx(async (tx) => {
      const token = await subscribe(tx, "baja@example.org");
      const before = (
        await tx`select count(*)::int as n from newsletter_unsubscribes`
      )[0].n;
      const [{ ok }] =
        await tx`select unsubscribe_newsletter(${token}::uuid) as ok`;
      expect(ok).toBe(true);
      expect(
        await tx`select 1 from newsletter_subscribers where email = 'baja@example.org'`,
      ).toHaveLength(0);
      const [{ n }] =
        await tx`select count(*)::int as n from newsletter_unsubscribes where unsubscribed_on = current_date`;
      expect(n).toBeGreaterThanOrEqual(1);
      expect(
        (await tx`select count(*)::int as n from newsletter_unsubscribes`)[0].n,
      ).toBe(before + 1);
      // El mismo link otra vez, o uno inventado: no hace nada.
      const [{ ok: again }] =
        await tx`select unsubscribe_newsletter(${token}::uuid) as ok`;
      expect(again).toBe(false);
    }));

  it("quien se dio de baja puede volver, y tiene que confirmar de nuevo", () =>
    inTx(async (tx) => {
      const token = await subscribe(tx, "vuelve@example.org");
      await tx`update newsletter_subscribers set confirmed_at = now() where unsubscribe_token = ${token}`;
      await tx`select unsubscribe_newsletter(${token}::uuid)`;
      const nuevo = await subscribe(tx, "vuelve@example.org");
      expect(nuevo).not.toBe(token);
      const [s] =
        await tx`select confirmed_at from newsletter_subscribers where unsubscribe_token = ${nuevo}`;
      expect(s.confirmed_at).toBeNull();
    }));
});
