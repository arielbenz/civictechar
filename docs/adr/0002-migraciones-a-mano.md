# 0002: Las migraciones se corren a mano

**Estado:** vigente.

**Contexto.** El deploy de Vercel arma el sitio, pero no conviene que también cambie la base: una migración que borra o reescribe datos tiene que correr cuando alguien la decide y la revisa, no con cada merge.

**Decisión.** Las migraciones son archivos SQL numerados en `db/migrations`. `npm run db:migrate` aplica las que faltan, cada una en una transacción que también la anota en `schema_migrations`. En producción se corren a mano (`DATABASE_URL="<Neon>" npm run db:migrate`), antes del merge o junto con él.

**Consecuencias.**

- Si al merge le falta su migración en Neon, el build de Vercel falla (falta una columna).
- Las migraciones de datos llevan guardas ("solo si el dato sigue como estaba") y un comentario con la evidencia de cada cambio.
- Lo que borra datos va en su propio paso y con su propio "dale": correr una migración no autoriza otra cosa.
- `npm run db:setup` arma una base nueva y carga el seed (una foto del 28/11/2026) justo después de la primera migración, como pasó en producción.
