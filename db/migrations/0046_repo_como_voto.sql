-- ¿Cómo Votó?: suma el repositorio, que la ficha no tenía. El README lo presenta como el código del
-- sitio y su CNAME es comovoto.dev.ar. Sirve además mientras el sitio no abre (al 22/12/2026 dev.ar
-- responde "Espacio no disponible"): los datos se siguen actualizando ahí, por eso queda Activo.
--
-- No pisa un repositorio cargado antes desde el panel.

update projects set repo_url = 'https://github.com/rquiroga7/como_voto'
 where slug = 'como-voto' and repo_url is null;
