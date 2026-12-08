// npm run db:migrate            → aplica las migraciones que falten
// npm run db:migrate -- --seed  → en una base nueva, además carga los datos iniciales (db/seed.sql)
//   justo después de la primera migración, como pasó en producción: el seed es una foto del
//   28/11/2026 y las migraciones de datos que vienen después lo actualizan (y algunas lo necesitan).
import { readdirSync, readFileSync } from "node:fs";
import postgres from "postgres";
import { databaseUrl } from "./env.mjs";

const sql = postgres(databaseUrl(), { onnotice: () => {}, max: 1 });

try {
  await sql`create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())`;
  const done = new Set(
    (await sql`select name from schema_migrations`).map((r) => r.name),
  );
  const seed = process.argv.includes("--seed") && done.size === 0;
  const files = readdirSync("db/migrations")
    .filter((f) => f.endsWith(".sql"))
    .sort();

  for (const f of files) {
    if (done.has(f)) continue;
    await sql.begin(async (tx) => {
      await tx.unsafe(readFileSync(`db/migrations/${f}`, "utf8"));
      await tx`insert into schema_migrations (name) values (${f})`;
      // La tabla de provincias la crea la primera migración; vacía = todavía no se cargó el seed.
      if (seed) {
        const [{ empty }] =
          await tx`select not exists (select 1 from provinces) as empty`;
        if (empty) await tx.unsafe(readFileSync("db/seed.sql", "utf8"));
      }
    });
    console.log(`✓ ${f}`);
  }
  if (files.every((f) => done.has(f))) console.log("La base ya está al día.");

  if (seed) {
    const [{ p }] = await sql`select count(*)::int as p from projects`;
    console.log(`✓ seed: ${p} proyectos`);
  } else if (process.argv.includes("--seed"))
    console.log("La base ya tenía migraciones: no cargo el seed.");
} catch (e) {
  console.error("✗", e.message);
  process.exitCode = 1;
} finally {
  await sql.end();
}
