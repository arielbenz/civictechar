# 0001: El sitio corre sin base de datos, en modo demo

**Estado:** vigente.

**Contexto.** El sitio necesita Postgres, pero quien quiere ayudar con un texto o un estilo no debería tener que levantar una base, y el CI no debería necesitar secretos.

**Decisión.** Sin `DATABASE_URL`, `DEMO` es `true` (`src/lib/db.ts`). Las lecturas usan `src/lib/demo-projects.json`, y las acciones responden "ok" sin guardar nada. El build del CI y la prueba de humo corren así.

**Consecuencias.**

- Cada migración de datos se refleja también en el JSON de demo (sin reordenarlo).
- El modo demo no prueba la base: para eso están los tests de `db/tests`, contra un Postgres propio del CI.
- Toda acción nueva tiene que contemplar `DEMO` antes de tocar la base.
