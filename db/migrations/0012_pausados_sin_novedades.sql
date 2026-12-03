-- Los "Pausado" que se marcaron así por falta de novedades, y no porque haya evidencia de que frenaron,
-- pasan a "Sin novedades" (estado nuevo de la 0011). No se toca la fecha de verificación: es el mismo chequeo,
-- con un estado que dice mejor lo que se encontró. Solo cambia si siguen en "Pausado", por si alguien
-- ya los actualizó a mano.
--
-- Queda en "Pausado" the-things-network-santa-rosa: 0 gateways online es evidencia de que no funciona.

update projects set status = 'Sin novedades'
where status = 'Pausado' and slug in (
  'calidad-del-aire-en-escuelas-portenas', -- tubos pasivos en 57 escuelas; sin datos de que siga
  'reporta-ciudad',                        -- nació 2017, relanzada 2021; sin actividad reciente
  'playas-sostenibles',                    -- indicadores 2019, libro 2021
  'mapa-vecinal-del-delito',               -- Google My Maps, ago 2023; sin novedades
  'el-vecino-avisa',                       -- buzones 2018 + web 2019; sin novedades recientes
  'mapa-abierto-de-la-villa-31',           -- mapa impreso presentado en 2015
  'habitapp',                              -- app de 2020; sin datos de uso actual
  'yo-voto-informado',                     -- se arma por elección; última edición documentada 2021
  'chequeo-colectivo',                     -- últimas entradas visibles de la pandemia
  'cazadores-de-crecidas',                 -- el sitio sigue, sin novedades desde 2020
  'eter'                                   -- el sitio sigue; último cambio en el repo, 2020
);
