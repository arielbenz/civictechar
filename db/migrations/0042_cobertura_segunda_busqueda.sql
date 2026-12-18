-- Segunda búsqueda de diciembre (18/12/2026): 26 herramientas cívicas que no salieron en la 0041
-- porque estaban en otras fuentes: catálogos (Comunidad Abierta, el catálogo nacional de ciencia
-- ciudadana), GitHub, herramientas de ONG y universidades, y ArgentiNat en provincias con poco.
-- Quedaron afuera, por decisión, los portales de datos de gobiernos (API de Series de Tiempo, Datos
-- Salud, Datos Energía, Pergamino, Pérez), los proyectos sin autor conocido o en demo, los
-- históricos (Cargografías, Gasto Público Bahiense, VozData) y el portal de un bloque partidario.
-- Cada fila lleva su evidencia; todos los links se abrieron ese día (los de ArgentiNat se
-- comprobaron con la API de iNaturalist, porque el sitio rechaza pedidos automáticos). No carga nada
-- que ya exista con el mismo slug o link.

insert into projects (slug, name, province_id, place, is_national, tipo, tema, status, url,
                      open_data, maker, description, description_en, reviewed_on, review)
select v.slug, v.name, v.province_id, v.place, v.is_national, v.tipo::project_type, v.tema,
       v.status::project_status, v.url, v.open_data, v.maker, v.description, v.description_en,
       date '2026-12-18', 'publicado'
  from (values
  -- ONG ---------------------------------------------------------------------------------------
  -- Observatorio de Corrupción: https://corrupcion.acij.org.ar ; relanzado el 9/12/2026:
  -- https://acij.org.ar/relanzamos-el-observatorio-de-corrupcion-que-revelan-los-datos-sobre-mas-de-2-000-causas-judiciales-tramitadas-por-el-poder-judicial-de-la-nacion/
  ('observatorio-de-corrupcion', 'Observatorio de Corrupción', null, 'Alcance nacional', true, 'ONG', 'Transparencia', 'Activo', 'https://corrupcion.acij.org.ar', true, 'ACIJ',
   'Datos de más de 2.000 causas de corrupción de la Justicia nacional: cuántas llegan a juicio, cuánto dura la instrucción y en qué etapa está cada una. Se actualiza cada semana.',
   'Data on over 2,000 corruption cases in the federal courts: how many reach trial, how long investigations take and what stage each case is at. Updated weekly.'),
  -- Violencia policial: https://violenciapolicial.org.ar ; enlazada desde https://www.cels.org.ar/web/
  ('base-violencia-policial-cels', 'Base de datos sobre violencia policial', 'caba', 'CABA y conurbano bonaerense', false, 'ONG', 'Seguridad', 'Activo', 'https://violenciapolicial.org.ar', true, 'CELS',
   'Registra las muertes por violencia policial en la Ciudad de Buenos Aires y el conurbano desde 1996, con estadísticas, historias de las víctimas y la respuesta judicial.',
   'Records deaths caused by police violence in Buenos Aires City and its suburbs since 1996, with statistics, victims'' stories and the judicial response.'),
  -- Desclasificados: https://desclasificados.org.ar ; lanzado en marzo de 2020:
  -- https://cels.org.ar/web/en/2020/03/dictatorship-declassified-us-intelligence ; prácticas UBA 2026
  ('desclasificados', 'Desclasificados', null, 'Alcance nacional', true, 'ONG', 'Patrimonio', 'Activo', 'https://desclasificados.org.ar', true, 'Abuelas de Plaza de Mayo, CELS y Memoria Abierta',
   'Buscador de los documentos que desclasificó Estados Unidos sobre la última dictadura, con fichas detalladas, colecciones temáticas y descarga de cada PDF y del catálogo.',
   'Search tool for the documents the United States declassified about Argentina''s last dictatorship, with detailed records, themed collections and downloads.'),
  -- Dónde: https://donde.huesped.org.ar ("creada por Fundación Huésped")
  ('donde-huesped', 'Dónde', null, 'Alcance nacional', true, 'ONG', 'Salud', 'Activo', 'https://donde.huesped.org.ar', false, 'Fundación Huésped',
   'Mapa para encontrar cerca tuyo dónde conseguir preservativos y anticonceptivos, hacerte el test de VIH, vacunarte o acceder a la interrupción del embarazo.',
   'Map to find nearby places to get condoms and contraception, an HIV test, vaccines or access to abortion services.'),
  -- OEAR: https://oear.cippec.org (la portada dice "prototipo conceptual"; destacado en https://cippec.org/)
  ('observatorio-electoral-argentino', 'Observatorio Electoral Argentino', null, 'Alcance nacional', true, 'ONG', 'Participación', 'Prototipo', 'https://oear.cippec.org', true, 'CIPPEC',
   'Reglas, resultados y representación electoral de las 24 jurisdicciones: mapa por provincia, calendario electoral, explorador de resultados y explicadores sobre BUP, PASO y paridad.',
   'Electoral rules, results and representation for all 24 jurisdictions: a map by province, election calendar, results explorer and explainers on ballots, primaries and parity.'),
  -- Calculadora de inflación: https://chequeado.com/inflacionacumulada (en "Herramientas" de chequeado.com)
  ('calculadora-de-inflacion-chequeado', 'Calculadora de inflación acumulada', null, 'Alcance nacional', true, 'ONG', 'Datos abiertos', 'Activo', 'https://chequeado.com/inflacionacumulada', false, 'Chequeado',
   'Calcula cuánto subieron los precios entre dos fechas y cuánto vale hoy un monto de antes, con el índice de precios del INDEC desde 2017.',
   'Calculates how much prices rose between two dates and what an old amount is worth today, using INDEC''s consumer price index since 2017.'),
  -- Desiertos de noticias: https://desiertosinformativos.fopea.org ; estudio de 2021:
  -- https://ijnet.org/es/story/en-argentina-los-desiertos-de-noticias-afectan-un-tercio-de-la-poblaci%C3%B3n
  ('desiertos-de-noticias', 'Desiertos de noticias en la Argentina', null, 'Alcance nacional', true, 'ONG', 'Desinformación', 'Sin novedades', 'https://desiertosinformativos.fopea.org', true, 'FOPEA',
   'Mapa que clasifica cada departamento del país y cada barrio porteño según cuánta información local tiene, de desierto a bosque, con los datos para descargar.',
   'Map classifying every department in the country and every Buenos Aires neighborhood by how much local news it has, from desert to forest, with downloadable data.'),
  -- Ciencia ciudadana y universidades ---------------------------------------------------------
  -- SAMHI: https://samhi.cima.fcen.uba.ar (reportes hasta el 12/12/2026) ; catálogo de ciencia ciudadana:
  -- https://argentina.gob.ar/sites/default/files/ciencia_ciudadana-en-3ra-edicion.pdf
  ('samhi', 'SAMHI', null, 'Alcance nacional', true, 'Ciencia ciudadana', 'Ambiente', 'Activo', 'https://samhi.cima.fcen.uba.ar', true, 'CIMA (UBA-CONICET) y Servicio Meteorológico Nacional',
   'La gente reporta granizo, tornados, viento fuerte o lluvia intensa y lo que causaron. Los reportes se ven en un mapa y arman una base de datos de tormentas en Sudamérica.',
   'People report hail, tornadoes, strong winds or heavy rain and the damage they caused. Reports appear on a map and build a database of severe weather in South America.'),
  -- EcoRegistros: https://www.ecoregistros.org (más de 2.548.000 registros) ; catálogo de ciencia ciudadana
  ('ecoregistros', 'EcoRegistros', null, 'Alcance nacional', true, 'Ciencia ciudadana', 'Biodiversidad', 'Activo', 'https://www.ecoregistros.org', true, 'Jorge La Grotteria',
   'Base de datos colaborativa de seres vivos, sobre todo aves: cualquiera sube sus registros con foto y lugar. Desde 2011 junta más de 2,5 millones de registros.',
   'Collaborative database of living things, mostly birds: anyone can upload records with a photo and location. Since 2011 it has gathered over 2.5 million records.'),
  -- Huellas de la Memoria: https://www.huellasdelamemoria.com.ar (2018; 181 casos más en 2022) ; catálogo de ciencia ciudadana
  ('huellas-de-la-memoria', 'Huellas de la Memoria', 'buenos-aires', 'La Plata, Berisso y Ensenada', false, 'Universidad', 'Patrimonio', 'Activo', 'https://www.huellasdelamemoria.com.ar', false, 'UNLP, con el Espacio de Memoria ex Comisaría 5ta y Diario 0221',
   'Mapa colaborativo con las historias de vida de las víctimas del terrorismo de Estado de La Plata, Berisso y Ensenada, ubicadas donde las secuestraron. Se pueden sumar fotos y documentos.',
   'Collaborative map with the life stories of victims of state terrorism in La Plata, Berisso and Ensenada, placed where they were abducted. People can add photos and documents.'),
  -- Vecinos -----------------------------------------------------------------------------------
  -- Mendoza Transparente: https://mendoza-transparente.com ("actualizado el 1 de noviembre de 2026") ;
  -- https://github.com/unllamas/mendoza-transparente (último commit 7/12/2026)
  ('mendoza-transparente', 'Mendoza Transparente', 'mendoza', 'Provincia de Mendoza', false, 'Vecinos', 'Transparencia', 'Activo', 'https://mendoza-transparente.com', true, 'Jona Llamas',
   'Junta los datos públicos de Mendoza y sus 18 municipios (deuda, coparticipación, empleo público, compras y funcionarios), los explica simple y enlaza cada número a su fuente.',
   'Brings together public data from Mendoza and its 18 municipalities (debt, revenue sharing, public jobs, procurement and officials), explains it simply and links every figure to its source.'),
  -- Ríos Limpios: https://www.rioslimpios.com.ar ; https://www.rioslimpios.com.ar/equipo ; changelog hasta el 14/10/2026
  ('rios-limpios', 'Ríos Limpios', null, 'Alcance nacional', true, 'Vecinos', 'Inundaciones', 'Activo', 'https://www.rioslimpios.com.ar', true, 'Pedro Castro Feijoo',
   'Muestra el nivel de los ríos del país contra los niveles oficiales de alerta y te avisa por mail cuando tu río los cruza. Usa datos del INA, Prefectura y el SMN.',
   'Shows river levels across the country against official alert levels and emails you when your river crosses them. Uses data from INA, the Coast Guard and the weather service.'),
  -- Colectivos San Juan: https://colectivossj.com.ar ; https://github.com/LeoAl1590/Colectivos-San-Juan (último commit 18/12/2026)
  ('colectivos-san-juan', 'Colectivos San Juan', 'san-juan', 'Gran San Juan', false, 'Vecinos', 'Transporte', 'Activo', 'https://colectivossj.com.ar', false, 'Leo Alcaraz',
   'Web y app independiente para saber cuándo llega el colectivo de RedTulum: arribos en tiempo real, colectivos en el mapa, recorridos, paradas y tarifas. Gratis y sin registrarse.',
   'Independent web and app showing when the RedTulum bus arrives: real-time arrivals, buses on the map, routes, stops and fares. Free, no sign-up.'),
  -- AlertaForestal: https://www.alertaforestal.org ; https://github.com/Soysebalopez/alertaincendios (último commit 12/11/2026)
  ('alertaforestal', 'AlertaForestal', null, 'Alcance nacional', true, 'Emprendimiento', 'Ambiente', 'Activo', 'https://www.alertaforestal.org', false, 'Growing Bay',
   'Avisa gratis por Telegram si hay un incendio forestal cerca de donde vivís y el viento lleva el humo hacia vos. Cruza focos satelitales con el viento y tiene un mapa nacional.',
   'Free Telegram alerts when there''s a wildfire near you and the wind is carrying smoke your way. Combines satellite hotspots with wind data, plus a national map.'),
  -- DipuTracker: https://diputracker.vercel.app ; https://github.com/OsoCordobes/diputracker (último commit 18/12/2026)
  ('diputracker', 'DipuTracker', null, 'Alcance nacional', true, 'Vecinos', 'Transparencia', 'Activo', 'https://diputracker.vercel.app', true, 'Lautaro Amiune',
   'Recorre la Cámara de Diputados banca por banca: alineamiento con el gobierno, disidencias, poder de bisagra y un simulador de mayorías, con datos oficiales y dataset abierto.',
   'Goes through the Chamber of Deputies seat by seat: alignment with the government, dissent, swing power and a majority simulator, with official data and an open dataset.'),
  -- remedi.ar: https://remedi.ar ; https://github.com/psbella/remediar (último commit 17/12/2026)
  ('remedi-ar', 'remedi.ar', null, 'Alcance nacional', true, 'Vecinos', 'Salud', 'Activo', 'https://remedi.ar', false, 'Pablo Bella',
   'Buscador gratuito y sin publicidad de precios de medicamentos, con el precio con descuento de PAMI. Toma los datos oficiales y se actualiza solo todos los días.',
   'Free, ad-free search for medicine prices, including the PAMI discount price. It uses official data and updates itself every day.'),
  -- Índice Changuito: https://enri-escaray.github.io/indice-changuito/ ; https://github.com/enri-escaray/indice-changuito (17/12/2026)
  ('indice-changuito', 'Índice Changuito', null, 'Alcance nacional', true, 'Vecinos', 'Datos abiertos', 'Activo', 'https://enri-escaray.github.io/indice-changuito/', true, 'Enrique Escaray',
   'Mide cada día el precio de 49 productos en 9 cadenas de supermercados y calcula la inflación del súper. Cualquiera puede cargar un precio y descargar todo el historial.',
   'Tracks the daily price of 49 products across 9 supermarket chains and calculates grocery inflation. Anyone can add a price and download the full history.'),
  -- Hornalla: https://hornalla.vercel.app ; https://github.com/SantinoSpingola/hornalla (último commit 3/12/2026)
  ('hornalla', 'Hornalla', null, 'Alcance nacional', true, 'Vecinos', 'Inclusión', 'Activo', 'https://hornalla.vercel.app', false, 'Santino Spingola',
   'Herramientas gratis para comedores, merenderos y ollas populares: cuánto cuesta alimentar a su gente con la canasta del INDEC, despensa, cuentas y un mapa de organizaciones.',
   'Free tools for community kitchens: how much it costs to feed people based on INDEC''s food basket, pantry and accounts management, and a map of organizations.'),
  -- Observatorio Necochea: https://observatorio-necochea.github.io/mapa/ ;
  -- https://github.com/Observatorio-Necochea/mapa (último commit 18/12/2026)
  ('observatorio-necochea', 'Observatorio Necochea', 'buenos-aires', 'Necochea', false, 'Vecinos', 'Ambiente', 'Activo', 'https://observatorio-necochea.github.io/mapa/', true, 'Juan Sebastián Bértole',
   'Mapa de riesgo del partido de Necochea con datos abiertos: inundaciones, incendios rurales, focos de calor e historia de eventos desde 1980. Suma servicios de playa y seguridad vial.',
   'Risk map of Necochea built on open data: floods, rural fires, hotspots and a history of events since 1980. It also covers beach services and road safety.'),
  -- Espacio político --------------------------------------------------------------------------
  -- Santiago Reporta: https://www.santiagoreporta.com ; difundido por el concejal Agustín Acosta (6/5/2026):
  -- https://www.instagram.com/reel/C1e_h7uOHcu/
  ('santiago-reporta', 'Santiago Reporta', 'santiago-del-estero', 'Santiago del Estero', false, 'Espacio político', 'Reclamos', 'Activo', 'https://www.santiagoreporta.com', false, 'Agustín Acosta, concejal de Santiago del Estero',
   'Mapa donde los vecinos marcan un problema urbano en el lugar exacto, eligen la categoría y suben fotos. Los reportes quedan a la vista de todos y se comparten por WhatsApp.',
   'Map where residents pin an urban problem at its exact location, choose a category and upload photos. Reports are public and can be shared on WhatsApp.'),
  -- Gobierno (transparencia) ------------------------------------------------------------------
  -- MapaInversiones Argentina: https://mapainversiones.obraspublicas.gob.ar ("se actualiza diariamente") ;
  -- iniciativa 79 de Comunidad Abierta: https://datos.gob.ar/dataset/comunidad-abierta
  ('mapainversiones-argentina', 'MapaInversiones Argentina', null, 'Alcance nacional', true, 'Gobierno', 'Transparencia', 'Activo', 'https://mapainversiones.obraspublicas.gob.ar', true, 'Gobierno nacional (Obras Públicas)',
   'Mapa de la obra pública nacional con proyectos, montos y avance por territorio. Se actualiza a diario y tiene un formulario para proponer obras.',
   'Map of national public works with projects, amounts and progress by area. Updated daily, with a form to propose new works.'),
  -- Metas: https://www.argentina.gob.ar/jefatura/innovacion-ciencia-y-tecnologia/metas-gobierno-abierto ;
  -- revisión del IRM (dic. 2026): https://www.opengovpartnership.org/wp-content/uploads/2026/12/Argentina_Action-Plan-Review_2025-2026_for-public-comment_ES-.pdf
  ('metas-gobierno-abierto', 'Metas', null, 'Alcance nacional', true, 'Gobierno', 'Transparencia', 'Activo', 'https://www.argentina.gob.ar/jefatura/innovacion-ciencia-y-tecnologia/metas-gobierno-abierto', false, 'Dirección Nacional de Gobierno Abierto',
   'Para seguir cómo avanzan los compromisos del Plan Nacional de Gobierno Abierto ante la OGP, hito por hito. Sigue el sexto plan (2025-2027).',
   'Tracks progress on the commitments of Argentina''s National Open Government Action Plan with the OGP, milestone by milestone. Covers the sixth plan (2025-2027).'),
  -- ArgentiNat (mismo criterio que la Reserva Natural Olta) ----------------------------------
  -- Canal de la Patria: https://api.inaturalist.org/v1/projects/fauna-amenazada-por-el-canal-de-la-patria
  -- (creado el 3/4/2024 por Leonel Roget; 465 observaciones, la última del 13/11/2026)
  ('fauna-canal-de-la-patria', 'Fauna amenazada por el Canal de la Patria', 'santiago-del-estero', 'Canal de la Patria', false, 'Ciencia ciudadana', 'Animales', 'Activo', 'https://www.argentinat.org/projects/fauna-amenazada-por-el-canal-de-la-patria', true, 'Leonel Roget y colaboradores',
   'Proyecto de ArgentiNat que junta fotos de animales en los 10 km a cada lado del Canal de la Patria, una obra de 250 km, para documentar cuánta fauna queda atrapada o muere.',
   'ArgentiNat project gathering photos of animals within 10 km of the 250 km Canal de la Patria, to document how much wildlife gets trapped or dies there.'),
  -- Atropellados en Corrientes: https://api.inaturalist.org/v1/projects/animales-silvestres-atropellados-en-rutas-de-corrientes
  -- (creado el 23/10/2021; 241 observaciones, la última del 16/11/2026)
  ('fauna-atropellada-corrientes', 'Animales silvestres atropellados en rutas de Corrientes', 'corrientes', 'Provincia de Corrientes', false, 'Ciencia ciudadana', 'Animales', 'Activo', 'https://www.argentinat.org/projects/animales-silvestres-atropellados-en-rutas-de-corrientes', true, 'Comunidad de ArgentiNat',
   'Proyecto de ArgentiNat donde cualquiera sube la foto y el lugar de un animal silvestre atropellado en Corrientes. Arma un mapa de los tramos más peligrosos para la fauna.',
   'ArgentiNat project where anyone can upload the photo and location of wildlife killed on Corrientes roads, building a map of the most dangerous stretches.'),
  -- Fauna sin vida en Formosa: https://api.inaturalist.org/v1/projects/fauna-sin-vida-en-formosa
  -- (creado el 9/8/2022 por Martín Ferrari; 127 observaciones, la última del 22/9/2026)
  ('fauna-sin-vida-formosa', 'Fauna sin vida en Formosa', 'formosa', 'Provincia de Formosa', false, 'Ciencia ciudadana', 'Animales', 'Activo', 'https://www.argentinat.org/projects/fauna-sin-vida-en-formosa', true, 'Martín Ferrari y colaboradores',
   'Proyecto de ArgentiNat que junta registros con foto y lugar de fauna atropellada en rutas y calles de Formosa, para saber dónde y qué especies mueren más.',
   'ArgentiNat project collecting photo records of roadkill on Formosa''s roads and streets, to learn where and which species die most.'),
  -- Ranita de Chaltén: https://api.inaturalist.org/v1/projects/ranita-de-chalten
  -- (creado el 1/9/2023 por Fundación Anfibia; 17 observaciones, la última del 2/5/2026)
  ('ranita-de-chalten', 'Ranita de Chaltén', 'santa-cruz', 'El Chaltén', false, 'Ciencia ciudadana', 'Biodiversidad', 'Activo', 'https://www.argentinat.org/projects/ranita-de-chalten', true, 'Fundación Anfibia',
   'Proyecto de ArgentiNat que pide a vecinos y visitantes fotos de la ranita de Chaltén, un anfibio que solo vive en Santa Cruz, para saber dónde están sus poblaciones.',
   'ArgentiNat project asking residents and visitors for photos of the Chaltén frog, an amphibian found only in Santa Cruz, to map where its populations live.')
  ) as v(slug, name, province_id, place, is_national, tipo, tema, status, url, open_data, maker,
         description, description_en)
 where not exists (
   select 1 from projects p
    where p.slug = v.slug or lower(rtrim(p.url, '/')) = lower(rtrim(v.url, '/')));

insert into organizations (slug, name, kind) values
  ('cels', 'CELS', 'ONG'),
  ('abuelas-de-plaza-de-mayo', 'Abuelas de Plaza de Mayo', 'ONG'),
  ('memoria-abierta', 'Memoria Abierta', 'ONG'),
  ('fundacion-huesped', 'Fundación Huésped', 'ONG'),
  ('cippec', 'CIPPEC', 'ONG'),
  ('fopea', 'FOPEA', 'ONG'),
  ('universidad-de-buenos-aires', 'Universidad de Buenos Aires', 'Universidad'),
  ('servicio-meteorologico-nacional', 'Servicio Meteorológico Nacional', 'Gobierno'),
  ('fundacion-anfibia', 'Fundación Anfibia', 'ONG')
on conflict (slug) do nothing;

insert into project_organizations (project_id, organization_id)
select p.id, o.id
  from (values
  ('acij', 'observatorio-de-corrupcion'),
  ('cels', 'base-violencia-policial-cels'),
  ('abuelas-de-plaza-de-mayo', 'desclasificados'),
  ('cels', 'desclasificados'),
  ('memoria-abierta', 'desclasificados'),
  ('fundacion-huesped', 'donde-huesped'),
  ('cippec', 'observatorio-electoral-argentino'),
  ('chequeado', 'calculadora-de-inflacion-chequeado'),
  ('fopea', 'desiertos-de-noticias'),
  ('universidad-de-buenos-aires', 'samhi'),
  ('conicet', 'samhi'),
  ('servicio-meteorologico-nacional', 'samhi'),
  ('universidad-nacional-de-la-plata', 'huellas-de-la-memoria'),
  ('gobierno-nacional', 'mapainversiones-argentina'),
  ('gobierno-nacional', 'metas-gobierno-abierto'),
  ('fundacion-anfibia', 'ranita-de-chalten')
  ) as v(org, project)
  join organizations o on o.slug = v.org
  join projects p on p.slug = v.project
on conflict do nothing;
