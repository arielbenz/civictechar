# 0006: Los plazos de borrado los cumple el código

**Estado:** vigente.

**Contexto.** El texto legal ("Cuánto tiempo los guardamos") prometía plazos que nadie cumplía: los mails de los envíos y de los avisos no se borraban nunca, y el del newsletter quedaba guardado después de la baja.

**Decisión.** Cada plazo tiene código que lo cumple:

- `purge_old_data()` (migración `0029`) la llama el robot semanal de links. Borra los envíos 12 meses después de la decisión, el mail de los avisos 12 meses después de resolverlos y las sesiones vencidas.
- La baja del newsletter borra el mail en el momento. Para las cuentas del panel quedan solo fechas (`newsletter_unsubscribes`) y contadores (`newsletter_issues.sent`).

**Consecuencias.**

- Cada dato personal nuevo entra al texto legal con su plazo y, en el mismo PR, a la limpieza.
- Ojo con `on delete cascade`: borrar a una persona puede llevarse filas que servían para contar. Antes de borrar, pasar esas cuentas a un contador.
- Los tests de `db/tests/datos.test.ts` cubren cada plazo.
