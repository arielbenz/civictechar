-- Revisión de los 14 proyectos "Sin novedades" (6/12/2026) y el primer proyecto de La Rioja.
-- Cada cambio tiene evidencia fechada (ver el PR). Los updates solo tocan fichas que siguen
-- en "Sin novedades", así no pisan lo que se haya revisado a mano mientras tanto.

-- Activos: hay actividad en el último año.
update projects set status = 'Activo', reviewed_on = '2026-12-06'
where status = 'Sin novedades' and slug in (
  'mapa-colaborativo-ba',  -- noticia oficial del 9/1/2026: más de 1.300 recursos y sigue creciendo
  'separapp'               -- la app sigue como "Tafí Viejo Reciclapp", actualizada en Play el 8/9/2026
);
-- SeparApp no tenía link: ahora es la app que publica la Municipalidad de Tafí Viejo con el mismo equipo.
update projects set url = 'https://play.google.com/store/apps/details?id=com.mycompany.tafiviejo'
where slug = 'separapp' and url is null;

-- Pausados: siguen en línea, pero sin actividad desde hace años.
update projects set status = 'Pausado', reviewed_on = '2026-12-06'
where status = 'Sin novedades' and slug in (
  'calidad-del-aire-en-escuelas-portenas',  -- última mención: PNUD, 24/10/2023
  'caminos-de-la-villa',                    -- datos hasta enero de 2021, último commit dic. 2020
  'cazadores-de-crecidas',                  -- el formulario anda; último registro, marzo de 2017
  'eter',                                   -- último commit 22/9/2020
  'maiten',                                 -- el mapa anda; últimos cambios 30/9/2024
  'mapa-vecinal-del-delito'                 -- último dato cargado 11/8/2023
);

-- Archivados: terminaron.
update projects set status = 'Archivado', reviewed_on = '2026-12-06'
where status = 'Sin novedades' and slug in (
  'chequeo-colectivo',   -- Chequeado rehízo la página como "¿Qué fue Chequeo Colectivo?" (nov. 2026)
  'habitapp',            -- la app ya no está en Play y el backend no responde
  'playas-sostenibles',  -- proyecto terminado: el libro se presentó el 20/8/2021
  'yo-voto-informado'    -- ver abajo
);
-- El dominio de Yo Voto Informado ahora es un casino: lo cambiamos por la copia del Internet Archive.
update projects set url = 'https://web.archive.org/web/20231001010438/https://www.yovotoinformado.org/', link_moved_to = null
where slug = 'yo-voto-informado' and url like '%yovotoinformado.org%' and url not like '%web.archive.org%';

-- La Rioja: su primer proyecto. Ciencia ciudadana en ArgentiNat (iNaturalist), creado el 1/7/2026;
-- al 6/12/2026 tiene 1.401 observaciones de 38 personas y la última es del 3/12/2026.
insert into projects
  (slug, name, province_id, place, is_national, tipo, tema, description, description_en, url, maker,
   status, reviewed_on, repo_url, open_data, review)
values
  ('reserva-natural-olta', 'Reserva Natural Olta en ArgentiNat', 'la-rioja', 'Olta', false, 'Ciencia ciudadana', 'Biodiversidad',
   'Proyecto de ciencia ciudadana que reúne fotos de flora y fauna de la Reserva Natural Olta para hacer un inventario y apoyar su delimitación.',
   'Citizen-science project that gathers photos of plants and animals in the Olta Nature Reserve to build an inventory and support its boundaries.',
   'https://www.argentinat.org/projects/reserva-natural-olta-la-rioja', 'Jeremías Posse y colaboradores',
   'Activo', '2026-12-06', null, true, 'publicado')
on conflict (slug) do nothing;
