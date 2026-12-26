-- Ocho proyectos encontrados al recorrer las 755 fichas de argentino.dev, un directorio comercial de
-- software argentino. Abiertos y revisados el 26/12/2026.
--
--   - Monitor Argy: autor en /acerca. Series en CSV; los cálculos propios, CC BY 4.0.
--   - Monitorcillo: el sitio lo firma Fierillo. Código MIT.
--   - Coima: código AGPL-3.0, de la cuenta patopolser en GitHub. Prototipo: el sitio se presenta como demo
--     y muestra a los organismos, proveedores y funcionarios con seudónimos.
--   - Encontra Tu Mascota: al pie firma Eugenio, sin apellido.
--   - CeliMap, Irlox, alSubte y DEF.ar no dicen quién los hace: figuran con el nombre del sitio, porque
--     muestran de dónde salen sus datos (Irlox, en su página de Google Play).
--
-- open_data = "usa o publica datos públicos". CeliMap y Encontra Tu Mascota se arman sobre todo con lo que
-- carga la gente: van sin la marca.
--
-- Afuera por ahora: Río Vigía (error del servidor) y VoyBien (el dominio no responde).
--
-- No carga nada si ya existe el mismo slug o link.

insert into projects (slug, name, province_id, place, is_national, tipo, tema, status, url, repo_url,
                      open_data, maker, description, description_en, reviewed_on, review)
select v.slug, v.name, v.province_id, v.place, v.is_national, v.tipo::project_type, v.tema,
       v.status::project_status, v.url, v.repo, v.open_data, v.maker, v.description, v.description_en,
       date '2026-12-26', 'publicado'
  from (values
  ('monitor-argy', 'Monitor Argy', null, 'Alcance nacional', true,
   'Vecinos', 'Datos abiertos', 'Activo', 'https://monitorargy.com', null, true, 'Giorgio Tacchini',
   'Reúne más de mil series públicas de la economía argentina, como inflación, empleo, salarios y dólar. De cada una muestra si el dato está al día, de dónde sale y cuándo se publica el próximo. Se descargan en CSV.',
   'Brings together over a thousand public data series on Argentina''s economy, such as inflation, jobs, wages and the dollar. For each one it shows whether it is up to date, its source and when the next figure is due. CSV downloads.'),
  ('monitorcillo', 'Monitorcillo', null, 'Alcance nacional', true,
   'Vecinos', 'Datos abiertos', 'Activo', 'https://monitorcillo.fierillo.world',
   'https://github.com/Fierillo/monitorcillo', true, 'Fierillo',
   'Tabla de indicadores de la economía argentina armada con datos del INDEC, el BCRA y otras fuentes: pobreza, poder adquisitivo, deuda, empleo y gasto público, con el último dato y la fecha del próximo.',
   'Table of indicators on Argentina''s economy built with data from INDEC, the Central Bank and other sources: poverty, purchasing power, debt, jobs and public spending, with the latest figure and the date of the next one.'),
  ('coima', 'Coima', null, 'Alcance nacional', true,
   'Vecinos', 'Transparencia', 'Prototipo', 'https://coima-demo.com',
   'https://github.com/patopolser/Coima', true, 'patopolser',
   'Analiza las compras y contrataciones del Estado Nacional y marca patrones para que los revisen periodistas y auditores. Son indicios estadísticos, no acusaciones: la demo usa datos reales con los nombres cambiados.',
   'Analyzes Argentina''s national government procurement and flags patterns for journalists and auditors to review. These are statistical indicators, not accusations: the demo uses real data with names replaced.'),
  ('celimap', 'CeliMap', null, 'Alcance nacional', true,
   'Vecinos', 'Salud', 'Activo', 'https://www.celimap.com.ar', null, false, 'CeliMap',
   'Mapa colaborativo de restaurantes, panaderías y comercios con opciones sin TACC en todo el país. Indica cuáles son 100% libres de gluten. Antes de comer hay que confirmar con el local.',
   'Collaborative map of restaurants, bakeries and shops with gluten-free options across Argentina. It shows which ones are 100% gluten-free. Always confirm with the venue before eating.'),
  ('irlox', 'Irlox', 'caba', 'CABA y conurbano bonaerense', false,
   'Emprendimiento', 'Transporte', 'Activo', 'https://irlox.com', null, true, 'Irlox',
   'App gratuita que muestra en tiempo real cuándo llegan los colectivos y los trenes del AMBA y cómo está el subte. Funciona en Android, iPhone y la web. No es oficial.',
   'Free app showing real-time bus and train arrivals in the Buenos Aires metropolitan area and the status of the subway. Works on Android, iPhone and the web. Unofficial.'),
  ('alsubte', 'alSubte', 'caba', 'CABA', false,
   'Vecinos', 'Transporte', 'Activo', 'https://alsubte.com.ar', null, true, 'alSubte',
   'Muestra el estado del subte porteño y el Premetro: demoras, paros, obras y horarios del primer y último tren. Cruza la información oficial con los medios y los reportes de pasajeros. No es oficial.',
   'Shows the status of the Buenos Aires subway and Premetro: delays, strikes, works and first and last train times. Combines official information with news outlets and passenger reports. Unofficial.'),
  ('def-ar', 'DEF.ar', null, 'Alcance nacional', true,
   'Vecinos', 'Transparencia', 'Activo', 'https://def.ar', null, true, 'DEF.ar',
   'Base de datos sobre la defensa argentina: fuerzas, equipamiento, bases, personal y programas, con buscador, mapa y la fuente de cada dato. Usa solo información pública y parte se puede descargar. No es oficial.',
   'Database on Argentina''s defense: armed forces, equipment, bases, personnel and programs, with search, a map and the source of each figure. Uses only public information, part of it downloadable. Unofficial.'),
  ('encontra-tu-mascota', 'Encontra Tu Mascota', null, 'Alcance nacional', true,
   'Vecinos', 'Animales', 'Activo', 'https://encontratumascota.ar', null, false, 'Eugenio',
   'Mapa de animales en adopción, en tránsito y perdidos que publican refugios y rescatistas de distintas ciudades. Se puede filtrar por edad, tamaño, castración y vacunas.',
   'Map of animals up for adoption, in foster care or lost, posted by shelters and rescuers in different cities. It can be filtered by age, size, neutering and vaccines.')
  ) as v(slug, name, province_id, place, is_national, tipo, tema, status, url, repo, open_data, maker, description, description_en)
 where not exists (
   select 1 from projects p
    where p.slug = v.slug or lower(rtrim(p.url, '/')) = lower(rtrim(v.url, '/')));
