# 0004: El panel no tiene contraseñas

**Estado:** vigente.

**Contexto.** El panel lo usan pocas personas y de vez en cuando. Las contraseñas se olvidan, se repiten y hay que guardarlas bien.

**Decisión.** Se entra con un link por mail (`src/lib/auth.ts`):

- El link vale 15 minutos, una sola vez y solo en el navegador donde se pidió (cookie de nonce). Se confirma con un botón, porque los servicios de mail abren los links solos.
- Se pueden pedir 3 links cada 15 minutos.
- La sesión vence a los 7 días sin uso, y a los 30 como máximo.
- Cada entrada nueva manda un mail de aviso. En `/admin/sesiones` se ven y se cierran las sesiones.
- En la base solo se guardan hashes.

**Consecuencias.** Entrar depende de que el mail llegue (Brevo). Sin `BREVO_API_KEY`, el link sale en la terminal, que sirve en local.
