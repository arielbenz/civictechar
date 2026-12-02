# Cómo contribuir

¡Gracias por querer sumar! Antes de ponerte a trabajar, leé esto para no gastar tiempo en algo que después no podamos aceptar.

## Sumar o corregir un proyecto

**No hace falta un PR.** Usá el formulario de [civictech.ar/sumar](https://civictech.ar/sumar): el proyecto queda pendiente y lo revisamos desde el panel. Para corregir los datos de un proyecto que ya está publicado (link roto, estado, descripción), abrí un issue o escribinos a hola@civictech.ar.

Los PRs que tocan `db/seed.sql` o las migraciones solo para agregar proyectos se van a cerrar y te vamos a pedir que uses el formulario.

## Código

- **Bugs**: abrí un issue con los pasos para reproducirlo. Si querés arreglarlo vos, mandá el PR directamente.
- **Cosas nuevas**: abrí un issue primero para charlarlo. Así no hacés un PR grande que no encaja con el rumbo del sitio.
- **Traducciones**: los textos están en `src/lib/dict/es.ts` y `en.ts`. Las correcciones al inglés son bienvenidas.

## Arrancar en local

Seguí el [README](README.md). Con el modo demo (sin `DATABASE_URL`) alcanza para la mayoría de los cambios.

Antes de mandar el PR:

```bash
npm run validate   # lint, formato y tests
npm run build
```

Es lo mismo que corre el CI. Si es tu primer PR en el repo, el CI espera a que un mantenedor lo apruebe para correr.

## Estilo

- Los textos del sitio, los commits y los comentarios van en castellano rioplatense (vos, no tú).
- Un PR por tema, chico y con una descripción de qué cambia y por qué.
- Para botones, campos y links usá las clases del design system (`btn`, `field`, `link`…); están todas en [/design](https://civictech.ar/design). Si falta una variante, sumala en `src/app/globals.css` y en esa página.
- Si cambiás la base, agregá una migración nueva en `db/migrations` (no edites las que ya existen).

## Seguridad

Si encontrás una vulnerabilidad, **no abras un issue público**. Mirá [SECURITY.md](SECURITY.md).

## Licencia

Al mandar un PR aceptás que tu código se publique bajo la [AGPL-3.0](LICENSE) y que los datos que aportes queden bajo [CC BY-NC-SA 4.0](LICENSE-DATA.md).
