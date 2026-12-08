import postgres from "postgres";

/**
 * Tests de las funciones SQL contra un Postgres de verdad, con todas las migraciones aplicadas
 * (`npm run db:setup` en una base vacía). Cada test corre en una transacción que se deshace al
 * final: no deja nada en la base y los tests no dependen entre sí.
 */
const url = process.env.TEST_DATABASE_URL;
if (!url)
  throw new Error(
    "Falta TEST_DATABASE_URL: la URL de una base con las migraciones aplicadas (ver db/tests/README.md).",
  );

export const sql = postgres(url, { max: 1, onnotice: () => {} });

export type Tx = postgres.TransactionSql;

class Rollback extends Error {}

export async function inTx(fn: (tx: Tx) => Promise<void>) {
  try {
    await sql.begin(async (tx) => {
      await fn(tx);
      throw new Rollback();
    });
  } catch (e) {
    if (!(e instanceof Rollback)) throw e;
  }
}

/** Corre algo que tiene que fallar sin cortar la transacción, y devuelve el mensaje del error. */
export async function failure(tx: Tx, fn: (sp: Tx) => Promise<unknown>) {
  try {
    await tx.savepoint((sp) => fn(sp as Tx));
  } catch (e) {
    return e instanceof Error ? e.message : String(e);
  }
  throw new Error("Se esperaba un error y no hubo ninguno.");
}

/** Un proyecto de prueba, publicado salvo que se pida otra cosa. Devuelve su id. */
export async function project(
  tx: Tx,
  slug: string,
  review: "pendiente" | "publicado" | "rechazado" = "publicado",
) {
  const [{ id }] = await tx`
    insert into projects (slug, name, description, province_id, place, is_national, tipo, tema, status, review)
    values (${slug}, ${"Prueba " + slug}, 'Descripción de prueba.', 'santa-fe', 'Rosario', false,
            'Vecinos', 'Reclamos', 'Activo', ${review}::review_state)
    returning id`;
  return id as string;
}
