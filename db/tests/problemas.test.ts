import { randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { failure, inTx, sql, type Tx } from "./helpers";

afterAll(() => sql.end());

/** Problemas sin resolver: todavía no se ven en el sitio (PROBLEMAS_ABIERTO), pero las funciones ya están. */
const submit = async (tx: Tx, title = "  Faltan rampas en las esquinas  ") =>
  (
    await tx`select submit_problem(${title}, ${"  Muchas esquinas del centro no tienen rampa.  "},
                                   'santa-fe', ${"  "}) as id`
  )[0].id as string;

const publish = (tx: Tx, id: string) =>
  tx`select moderate('problem', ${id}::uuid, 'publicado', null, 'admin@example.org')`;

const visible = async (tx: Tx, id: string) =>
  (
    await tx`select votes, takers, published_at from public_problems where id = ${id}`
  )[0];

describe("submit_problem", () => {
  it("entra como pendiente, recortado y sin verse en el sitio", () =>
    inTx(async (tx) => {
      const id = await submit(tx);
      const [p] =
        await tx`select title, description, city, review from problems where id = ${id}`;
      expect(p).toEqual({
        title: "Faltan rampas en las esquinas",
        description: "Muchas esquinas del centro no tienen rampa.",
        city: null,
        review: "pendiente",
      });
      expect(await visible(tx, id)).toBeUndefined();
    }));

  it("rechaza títulos de menos de 5 caracteres, aunque vengan con espacios", () =>
    inTx(async (tx) => {
      expect(await failure(tx, (sp) => submit(sp, "  abc       "))).toMatch(
        /problems_title_check/,
      );
    }));
});

describe("moderate (problemas)", () => {
  it("publicar lo muestra en el sitio, con fecha, y queda en el historial", () =>
    inTx(async (tx) => {
      const id = await submit(tx);
      await publish(tx, id);
      const p = await visible(tx, id);
      expect(p).toMatchObject({ votes: 0, takers: 0 });
      expect(p.published_at).not.toBeNull();
      const [log] =
        await tx`select entity, action from moderation_log where entity_id = ${id}`;
      expect(log).toEqual({ entity: "problem", action: "publicar" });
    }));
});

// Votar ("A mí también me pasa") y "Yo lo encaro" funcionan igual: una por votante, se prende y se apaga.
for (const [fn, column] of [
  ["toggle_problem_vote", "votes"],
  ["toggle_problem_taker", "takers"],
] as const) {
  describe(fn, () => {
    const toggle = async (tx: Tx, id: string, voter: string) =>
      (await tx`select ${tx(fn)}(${id}::uuid, ${voter}::uuid) as on`)[0]
        .on as boolean;

    it("prende y apaga el de un mismo votante, y cuenta a cada uno una vez", () =>
      inTx(async (tx) => {
        const id = await submit(tx);
        await publish(tx, id);
        const [a, b] = [randomUUID(), randomUUID()];
        expect(await toggle(tx, id, a)).toBe(true);
        expect(await toggle(tx, id, b)).toBe(true);
        expect((await visible(tx, id))[column]).toBe(2);
        expect(await toggle(tx, id, a)).toBe(false);
        expect((await visible(tx, id))[column]).toBe(1);
      }));

    it("no deja sumarse a un problema pendiente ni a uno que no existe", () =>
      inTx(async (tx) => {
        const id = await submit(tx);
        expect(await failure(tx, (sp) => toggle(sp, id, randomUUID()))).toMatch(
          /no encontrado/,
        );
        expect(
          await failure(tx, (sp) => toggle(sp, randomUUID(), randomUUID())),
        ).toMatch(/no encontrado/);
      }));
  });
}
