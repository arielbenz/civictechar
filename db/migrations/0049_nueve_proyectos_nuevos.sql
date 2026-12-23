-- Nueve proyectos lanzados o difundidos entre octubre y diciembre de 2026, abiertos y revisados el 23/12/2026.
--
--   - Monitoreo de crecidas del Litoral: autor y link en lapoliticambiental.com.ar/contenido/8614.
--   - Ríos y Clima del Chaco: el autor figura en el sitio y en su política de privacidad. Código MIT.
--   - Trámites Arg: datos al 15/10/2026 en CSV y JSON (CC BY 4.0). Código MIT.
--   - Presupuesto Argentina: datos en /datos/ (CC BY 4.0). El repositorio es público, pero no tiene licencia de
--     código: va sin repo_url, porque la ficha lo mostraría como "Código abierto".
--   - Visor Sísmico de Argentina: lo presenta sismo.conicet.gov.ar/visor-sismico-de-argentina (1/10/2026).
--   - LEGIS: probado con una consulta; responde con las leyes y sus fuentes.
--   - Renovables Argentina: API en /api. Código MIT.
--   - Congreso Abierto: datos al 4/11/2026. Repositorio público sin licencia: también va sin repo_url.
--   - MCP datos.gob.ar: código MIT.
--
-- open_data = "usa o publica datos abiertos o públicos", como en el formulario de carga.
--
-- Corrige además presupuesto-2027: el Congreso lo sancionó el 22/12/2026 con cambios, y el sitio sigue
-- explicando la versión que mandó el Ejecutivo. La ficha ahora lo dice.
--
-- No carga nada si ya existe el mismo slug o link.

insert into projects (slug, name, province_id, place, is_national, tipo, tema, status, url, repo_url,
                      open_data, maker, description, description_en, reviewed_on, review)
select v.slug, v.name, v.province_id, v.place, v.is_national, v.tipo::project_type, v.tema,
       'Activo'::project_status, v.url, v.repo, true, v.maker, v.description, v.description_en,
       date '2026-12-23', 'publicado'
  from (values
  ('monitoreo-de-crecidas-del-litoral', 'Monitoreo de crecidas del Litoral', 'corrientes', 'Corrientes y el Litoral', false,
   'Vecinos', 'Inundaciones', 'https://www.damiancalderon.com/apps/monitoreo-crecidas-litoral', null, 'Damián Calderón',
   'Mapa de los ríos y represas de Brasil, Paraguay y Argentina que afectan al Litoral. Muestra cuánta agua entra y sale de cada represa y cuántos días tarda en llegar a Yacyretá. No es una alerta oficial.',
   'Map of the rivers and dams in Brazil, Paraguay and Argentina that affect the Litoral region. It shows how much water enters and leaves each dam and how many days it takes to reach Yacyretá. Not an official alert.'),
  ('rios-y-clima-del-chaco', 'Ríos y Clima del Chaco', 'chaco', 'Provincia del Chaco', false,
   'Vecinos', 'Inundaciones', 'https://panel-alertas-chaco.netlify.app',
   'https://github.com/marianoavalostech-arch/alertas-smn-chaco', 'Mariano Avalos',
   'Junta en un solo lugar las alertas del Servicio Meteorológico y del Gobierno del Chaco, la lluvia y la altura de los ríos Paraná, Paraguay y Bermejo, explicadas en lenguaje sencillo para los 70 municipios.',
   'Brings together alerts from the national weather service and the Chaco government, rainfall and the levels of the Paraná, Paraguay and Bermejo rivers, explained in plain language for all 70 municipalities.'),
  ('tramites-arg', 'Trámites Arg', null, 'Alcance nacional', true,
   'ONG', 'Trámites', 'https://tramites-arg.vercel.app', 'https://github.com/colossus-lab/tramites-arg', 'Colossus Lab',
   'Buscador de los trámites del Estado Nacional: qué organismo los atiende, cómo se hacen, qué piden y cuánto cuestan. Toda la base se puede descargar en CSV y JSON.',
   'Search tool for Argentina''s national government procedures: which agency handles each one, how to do it, what it requires and how much it costs. The whole database can be downloaded as CSV and JSON.'),
  ('presupuesto-argentina', 'Presupuesto Argentina', null, 'Alcance nacional', true,
   'Vecinos', 'Transparencia', 'https://presupuesto-argentina.vercel.app', null, 'Gabriel Palazzo',
   'Explica en lenguaje simple los presupuestos nacionales 2026 y 2027: en qué se gasta, qué cambia para cada persona y si se cumple. Tiene calculadora de impuestos, datos por provincia y series desde 1995.',
   'Explains Argentina''s 2026 and 2027 national budgets in plain language: where the money goes, what changes for each person and whether it is carried out. Includes a tax calculator, data by province and series since 1995.'),
  ('visor-sismico-de-argentina', 'Visor Sísmico de Argentina', null, 'Alcance nacional', true,
   'Universidad', 'Ambiente', 'https://observatoriosismologico.com.ar', null, 'Observatorio Sismológico (CIGEOBIO, CONICET-UNSJ)',
   'Mapa de los sismos que publica el INPRES, recientes e históricos. Se pueden filtrar por fecha, zona y magnitud, y ver en 3D a qué profundidad ocurrieron.',
   'Map of recent and historical earthquakes published by INPRES, Argentina''s seismic institute. They can be filtered by date, area and magnitude, and viewed in 3D to see how deep they occurred.'),
  ('legis-legislatura-portena', 'LEGIS', 'caba', 'CABA', false,
   'Gobierno', 'Inteligencia artificial', 'https://legischat.legislatura.gob.ar', null, 'Legislatura de la Ciudad de Buenos Aires',
   'Asistente de IA que responde consultas sobre las leyes porteñas y cita la fuente oficial. Cada ley tiene una ficha con su historia, el debate en el recinto y quiénes la votaron.',
   'AI assistant that answers questions about Buenos Aires City laws and cites the official source. Each law has a page with its history, the floor debate and who voted for it.'),
  ('renovables-argentina', 'Renovables Argentina', null, 'Alcance nacional', true,
   'Vecinos', 'Ambiente', 'https://renovables-argentina.vercel.app',
   'https://github.com/santigandolfo/renovables-argentina', 'Santiago Gandolfo',
   'Muestra cuánta de la potencia eléctrica del país es renovable y cómo fue cambiando, con un mapa de centrales y proyectos y la comparación entre provincias. Usa datos oficiales y los ofrece en una API.',
   'Shows how much of Argentina''s installed electric capacity is renewable and how it has changed, with a map of plants and projects and a comparison between provinces. Uses official data and offers it through an API.'),
  ('congreso-abierto', 'Congreso Abierto', null, 'Alcance nacional', true,
   'Vecinos', 'Transparencia', 'https://congreso-abierto-iota.vercel.app', null, 'Mauro Ciappina',
   'Una ficha por cada diputado y senador nacional con su bloque, comisiones, proyectos, viajes y votaciones, armada con los datos abiertos de las dos Cámaras. Se puede buscar por nombre, provincia, bloque o comisión.',
   'A page for each national deputy and senator with their bloc, committees, bills, trips and votes, built from both chambers'' open data. Searchable by name, province, bloc or committee.'),
  ('mcp-datos-gob-ar', 'MCP datos.gob.ar', null, 'Alcance nacional', true,
   'Vecinos', 'Datos abiertos', 'https://www.florenciaux.com/mcp-datosgobar',
   'https://github.com/FlorenciaAcu/datosgobar-mcp', 'Florencia Acuña',
   'Conector para consultar los datos públicos de datos.gob.ar y del INDEC desde asistentes de IA como Claude o ChatGPT. Cada respuesta trae la fuente y la fecha del dato. No pide cuenta ni es oficial.',
   'Connector for querying public data from datos.gob.ar and INDEC, Argentina''s statistics office, from AI assistants such as Claude or ChatGPT. Every answer includes the source and date. Unofficial, no account needed.')
  ) as v(slug, name, province_id, place, is_national, tipo, tema, url, repo, maker, description, description_en)
 where not exists (
   select 1 from projects p
    where p.slug = v.slug or lower(rtrim(p.url, '/')) = lower(rtrim(v.url, '/')));

insert into project_organizations (project_id, organization_id)
select p.id, o.id
  from (values
    ('tramites-arg', 'Colossus Lab', 'colossus-lab'),
    ('visor-sismico-de-argentina', 'Observatorio Sismológico (CIGEOBIO, CONICET-UNSJ)', 'conicet'),
    ('legis-legislatura-portena', 'Legislatura de la Ciudad de Buenos Aires', 'legislatura-de-la-ciudad-de-buenos-aires')
  ) as v(project_slug, maker, org_slug)
  join projects p on p.slug = v.project_slug and p.maker = v.maker
  join organizations o on o.slug = v.org_slug
on conflict do nothing;

update projects
   set description = 'Explica sin jerga el presupuesto nacional 2027 tal como el Gobierno lo mandó al Congreso, antes de los cambios con que se sancionó, y lo compara con el de 2026: adónde va la plata por tema, ministerio, programa y provincia, y qué obras incluye.',
       description_en = 'Explains Argentina''s 2027 national budget in plain language as the government sent it to Congress, before the changes made when it was passed, and compares it with 2026: where the money goes by topic, ministry, program and province, and which public works it includes.'
 where slug = 'presupuesto-2027'
   and description like 'Explica sin jerga el proyecto de presupuesto nacional 2027%';
