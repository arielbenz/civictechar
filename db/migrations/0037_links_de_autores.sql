-- Link de quien hace el proyecto (maker_url) para las fichas sin organización cuyo autor es una
-- persona con un perfil público que se pudo vincular con el proyecto (9/12/2026). Cada uno, solo si
-- sigue figurando la misma persona y todavía no tiene link: no pisa lo que se cargó desde el panel.
--
-- Por qué cada perfil es esa persona:
--   argentinadatos     LinkedIn que pasó quien modera (y el repo es github.com/enzonotario).
--   tucalerta          LinkedIn de un ingeniero de sistemas de Tucumán; el repo es github.com/ginona.
--   mapa-de-transparencia-del-estado
--                      LinkedIn de un consultor en anticorrupción; el repo es github.com/Viny2030 y
--                      su perfil académico, researchid.co/viny0.
--   santa-fe-pixelado  LinkedIn de quien mantiene civictech.ar.
--   tiny-santa-fe      Su cuenta de X publica el mapa de Tiny Santa Fe.
--   santiago-en-datos  Su página de Facebook publica los informes de Santiago en Datos.
--   chicho-ar          Su Instagram es el que presenta la cuenta de Chicho como "creada por el
--                      programador @sebamerloarg".

update projects p
   set maker_url = v.url
  from (values
    ('argentinadatos', 'Enzo Notario', 'https://www.linkedin.com/in/enzonotario/'),
    ('tucalerta', 'Gino Nacchio', 'https://www.linkedin.com/in/ginonacchio/'),
    ('mapa-de-transparencia-del-estado', 'Vicente Humberto Monteverde',
     'https://www.linkedin.com/in/vicentemonteverde/'),
    ('santa-fe-pixelado', 'Ariel Benz', 'https://www.linkedin.com/in/arielbenz/'),
    ('tiny-santa-fe', 'Nicolás Cavallin', 'https://x.com/NicolasCavallin'),
    ('santiago-en-datos', 'Alejandro Parnás', 'https://www.facebook.com/parnasale/'),
    ('chicho-ar', 'Sebastián Merlo', 'https://www.instagram.com/sebamerloarg/')
  ) as v(slug, maker, url)
 where p.slug = v.slug and p.maker = v.maker and p.maker_url is null;
