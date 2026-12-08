# Tests de la base

Prueban las funciones SQL (`submit_project`, `moderate`, `purge_old_data`, el newsletter, los problemas, el límite de votos…) contra un Postgres de verdad. Cada test corre en una transacción que se deshace al final, así que no dejan nada en la base.

En el CI corren solos, contra un Postgres armado desde cero con `npm run db:setup`. En tu máquina, con el Postgres de `docker compose`:

```sh
# Una vez: una base aparte, con todas las migraciones y el seed
psql postgres://civictech:civictech@localhost:5432/civictech -c "create database civictech_test"
DATABASE_URL=postgres://civictech:civictech@localhost:5432/civictech_test npm run db:setup

# Cada vez (si sumaste una migración, antes: DATABASE_URL=… npm run db:migrate)
TEST_DATABASE_URL=postgres://civictech:civictech@localhost:5432/civictech_test npm run test:db
```

Si cambiás una función SQL o sumás una con reglas propias, sumá el test acá.
