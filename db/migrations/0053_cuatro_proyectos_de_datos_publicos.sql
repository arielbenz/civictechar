-- Cuatro proyectos que trabajan con datos públicos, encontrados en X, abiertos y revisados el 29/12/2026.
--
--   - Licitapi: los términos dicen "proyecto personal de Leandro Silvestre di Vito". El sitio es gratis; la API
--     tiene un plan gratuito con límites y uno pago a medida. No enlaza un repositorio.
--   - Dólares que entran y salen: al pie dice "Creado por Bizk". Usa la API de Indicadores Cambiarios del BCRA,
--     con datos hasta septiembre de 2026.
--   - Dashboard Aeronáutico Argentina: firmado @mbattaglia07 (Matías Battaglia en X). Datos de ANAC hasta
--     septiembre de 2026. En X circula el link de la versión para celular; va el de la versión completa.
--   - Indicadores de Argentina: firmado @ramirocanadas. indec-dashboard.vercel.app redirige a la dirección que
--     va acá. El inicio compara mandatos presidenciales y cada serie cita su fuente.
--
-- Ninguno enlaza su código, así que van sin repo_url.
-- No carga nada si ya existe el mismo slug o link.

insert into projects (slug, name, province_id, place, is_national, tipo, tema, status, url,
                      open_data, maker, description, description_en, reviewed_on, review)
select v.slug, v.name, null, 'Alcance nacional', true, 'Vecinos'::project_type, v.tema,
       'Activo'::project_status, v.url, true, v.maker, v.description, v.description_en,
       date '2026-12-29', 'publicado'
  from (values
  ('licitapi', 'Licitapi', 'Transparencia', 'https://licitapi.com.ar', 'Leandro di Vito',
   'Buscador de licitaciones y compras públicas de la Nación, las provincias y municipios, con quién ganó y por cuánto cuando el organismo lo publica. También se consulta por API o desde asistentes de IA. No es oficial.',
   'Search engine for public tenders and purchases by Argentina''s national, provincial and municipal governments, with winners and amounts when published. Also available through an API and AI assistants. Not official.'),
  ('dolares-que-entran-y-salen', 'Dólares que entran y salen de la Argentina', 'Datos abiertos',
   'https://bcra.csyanzon.ar', 'Bizk',
   'Muestra cuántos dólares entran y salen del país cada mes desde 2003 y por qué: exportaciones, viajes, deuda, compra de dólares. Usa datos del Banco Central, que se pueden descargar. No es un sitio oficial.',
   'Shows how many dollars enter and leave Argentina each month since 2003 and why: exports, travel, debt, dollar purchases. Uses Central Bank data, which can be downloaded. Not an official site.'),
  ('dashboard-aeronautico-argentina', 'Dashboard Aeronáutico Argentina', 'Transporte',
   'https://visor-aeronautico-arg.pages.dev', 'Matías Battaglia',
   'Mapa de los vuelos comerciales y los pasajeros de cada ruta desde 2001, con datos de la ANAC. Se filtra por provincia y aeropuerto, y permite comparar períodos para ver qué rutas crecieron o se perdieron.',
   'Map of commercial flights and passengers on each route since 2001, using data from Argentina''s civil aviation authority (ANAC). Filter by province and airport, and compare periods to see which routes grew or were lost.'),
  ('indicadores-de-argentina', 'Indicadores de Argentina', 'Datos abiertos',
   'https://ramirocanadas.vercel.app', 'ramirocanadas',
   'Tablero de indicadores económicos y sociales desde 2003, como pobreza, inflación, empleo, reservas y deuda, comparados por mandato presidencial. Cada gráfico dice de dónde sale el dato y avisa cuando la serie tiene problemas.',
   'Dashboard of economic and social indicators since 2003, such as poverty, inflation, jobs, reserves and debt, compared by presidential term. Each chart names its data source and flags known problems with the series.')
  ) as v(slug, name, tema, url, maker, description, description_en)
 where not exists (
   select 1 from projects p
    where p.slug = v.slug or lower(rtrim(p.url, '/')) = lower(rtrim(v.url, '/')));
