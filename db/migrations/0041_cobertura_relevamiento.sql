-- Relevamiento de diciembre (17/12/2026): 22 herramientas cívicas que no estaban en el directorio,
-- buscadas por zona (nacional y CABA, Buenos Aires y centro, NOA y NEA, Cuyo y Patagonia) y
-- revisadas a mano. Quedaron afuera, por decisión, las apps, bots y portales de trámites de los
-- gobiernos (Mi Argentina, CiDi, Mi Docta, chatbots municipales…) y las infraestructuras de datos
-- geográficos (IDECOR, IDESA, IDEJuy…). También lo que no tenía link propio (Neuquén Accesible) o
-- daba error (Datos Gestión Abierta Córdoba).
-- Cada fila lleva su evidencia; todos los links se abrieron ese día. No carga nada que ya exista con
-- el mismo slug o link.

insert into projects (slug, name, province_id, place, is_national, tipo, tema, status, url,
                      open_data, maker, description, description_en, reviewed_on, review)
select v.slug, v.name, v.province_id, v.place, v.is_national, v.tipo::project_type, v.tema,
       v.status::project_status, v.url, v.open_data, v.maker, v.description, v.description_en,
       date '2026-12-17', 'publicado'
  from (values
  -- ¿Cómo Votó?: https://comovoto.dev.ar (actualizado el 28/11/2026) ;
  -- https://latinta.com.ar/2026/03/10/como-voto-web-para-no-perder-de-vista-legisladores/
  ('como-voto', '¿Cómo Votó?', null, 'Alcance nacional', true, 'Vecinos', 'Transparencia', 'Activo', 'https://comovoto.dev.ar', false, 'Rodrigo Quiroga',
   'Muestra cómo votó cada diputado y senador nacional en cada ley, con presentismo y alineamiento con los bloques. Enlaza el acta oficial de cada votación y el código es abierto.',
   'Shows how every national deputy and senator voted on each bill, with attendance and alignment with party blocs. Links to the official record of each vote; the code is open source.'),
  -- Década Votada: https://decadavotada.andytow.com (sesiones cargadas hasta el 17/12/2026) ;
  -- créditos en https://decadavotada.andytow.com/index-s.html
  ('decada-votada', 'Década Votada', null, 'Alcance nacional', true, 'Vecinos', 'Transparencia', 'Activo', 'https://decadavotada.andytow.com', false, 'Andy Tow, con Gonzalo Bellver, Luciano Amor y Martín Szyszlican',
   'Visualiza las votaciones nominales de Diputados desde 1993, del Senado desde 2004 y de la Legislatura porteña desde 2016, con cada legislador coloreado por bloque.',
   'Visualizes roll-call votes in the Chamber of Deputies since 1993, the Senate since 2004 and the Buenos Aires City Legislature since 2016, with each legislator colored by bloc.'),
  -- Argendata: https://argendata.fund.ar/sobre-argendata/ ;
  -- https://noticias.unsam.edu.ar/2026/08/24/contar-con-datos-presentacion-de-la-plataforma-argendata-de-fundar/
  ('argendata', 'Argendata', null, 'Alcance nacional', true, 'ONG', 'Datos abiertos', 'Activo', 'https://argendata.fund.ar', true, 'Fundar',
   'Datos y gráficos sobre la Argentina (ambiente, macroeconomía, población, producción, trabajo e ingresos), cada uno explicado por especialistas. Los datos se descargan libres.',
   'Data and charts about Argentina (environment, macroeconomics, population, production, work and income), each explained by specialists. The data can be freely downloaded.'),
  -- GEOFUEGO: https://geofuego.com.ar ; método en https://zenodo.org/records/23017740 (28/9/2026)
  ('geofuego', 'GEOFUEGO', null, 'Alcance nacional', true, 'Emprendimiento', 'Ambiente', 'Activo', 'https://geofuego.com.ar', true, 'AgentNeo (Germán Kovacevic)',
   'Mapa de incendios de la Argentina con focos de calor satelitales de la NASA cada tres horas e historial desde 2000. Publica un índice de riesgo de fuego por zona, con método abierto.',
   'Wildfire map of Argentina with NASA satellite hotspots every three hours and history since 2000. Publishes a fire-risk index by area, with an open method.'),
  -- RESTAURA: https://restaura.com.ar ; https://ri.conicet.gov.ar/handle/11336/298204
  ('restaura-tu-tala-amigo', 'RESTAURA (Tu Tala Amigo)', null, 'Alcance nacional', true, 'Ciencia ciudadana', 'Biodiversidad', 'Activo', 'https://restaura.com.ar', false, 'Equipo RESTAURA (IFEVA-CONICET)',
   'Ciencia ciudadana sobre árboles nativos: cada persona elige un árbol y registra cuándo florece y da frutos. Con esos datos se planifica la cosecha de semillas para restaurar bosques.',
   'Citizen science on native trees: each person adopts a tree and records when it flowers and fruits. The data is used to plan seed collection for forest restoration.'),
  -- Participación Ciudadana de la Legislatura: https://participacion.legislatura.gob.ar
  -- (audiencias con inscripción abierta hasta 2027, informe anual 2025)
  ('participacion-legislatura-portena', 'Participación Ciudadana de la Legislatura porteña', 'caba', 'CABA', false, 'Gobierno', 'Participación', 'Activo', 'https://participacion.legislatura.gob.ar', false, 'Legislatura de la Ciudad de Buenos Aires',
   'Portal para anotarse como orador en las audiencias públicas de la Legislatura porteña, ver el expediente de cada una y seguir las iniciativas populares.',
   'Portal to sign up as a speaker at the Buenos Aires City Legislature''s public hearings, see each hearing''s file and follow popular initiatives.'),
  -- MapaInversiones PBA: https://mapainversionespba.minfra.gba.gob.ar (presentado el 29/9/2026) ;
  -- https://www.gba.gob.ar/infraestructura/noticias/el_misp_present%C3%B3_herramientas_para_conocer_participar_y_auditar_la_obra
  ('mapainversiones-pba', 'MapaInversiones PBA', 'buenos-aires', 'Provincia de Buenos Aires', false, 'Gobierno', 'Transparencia', 'Activo', 'https://mapainversionespba.minfra.gba.gob.ar', true, 'Ministerio de Infraestructura de la Provincia de Buenos Aires',
   'Mapa de las obras públicas de la Provincia con estado, etapa, inversión y fotos de cada una. Cualquiera puede hacer consultas, subir fotos y dejar observaciones.',
   'Map of the Province''s public works with the status, stage, investment and photos of each one. Anyone can ask questions, upload photos and leave comments.'),
  -- Alerta Bahía: https://www.bahia.gob.ar/alertabahia/ ;
  -- https://www.bhinfo.com.ar/noticia/27501-Lanzan_la_app_Alerta_Bahia_informara_sobre_emergencias_y_eventos_meteorologicos-02082026
  ('alerta-bahia', 'Alerta Bahía', 'buenos-aires', 'Bahía Blanca', false, 'Gobierno', 'Inundaciones', 'Activo', 'https://www.bahia.gob.ar/alertabahia/', false, 'Municipio de Bahía Blanca',
   'Junta los pronósticos y alertas vigentes, cámaras en vivo del canal Maldonado y el arroyo Napostá y los protocolos de Defensa Civil. Surgió después de las inundaciones de 2025.',
   'Brings together current forecasts and alerts, live cameras on the Maldonado canal and Napostá stream, and Civil Defense protocols. It came after the 2025 floods.'),
  -- BlueSignal: https://bluesignal.org ;
  -- https://www.lacapitalmdp.com/crearon-una-plataforma-para-registrar-avistajes-de-animales-marinos-en-la-costa/ (28/8/2026)
  ('bluesignal', 'BlueSignal', 'buenos-aires', 'Mar del Plata', false, 'Ciencia ciudadana', 'Biodiversidad', 'Activo', 'https://bluesignal.org', false, 'Marcos Josserme',
   'Observatorio ciudadano para registrar avistajes de animales marinos en la costa, con ubicación, especie y foto. Empezó como piloto en Mar del Plata y ya suma reportes de otras ciudades.',
   'Citizen observatory to log marine animal sightings along the coast, with location, species and photo. It started as a pilot in Mar del Plata and now gets reports from other cities.'),
  -- Mapa del Delito de Mar del Plata: https://mdd-v2.web.app (la dirección de la nota redirige ahí) ;
  -- https://www.lacapitalmdp.com/vecinos-crean-el-mapa-del-delito-de-mar-del-plata-para-reclamar-respuestas-por-la-inseguridad/ (9/8/2026)
  ('mapa-del-delito-mar-del-plata', 'Mapa del Delito de Mar del Plata', 'buenos-aires', 'Mar del Plata', false, 'Vecinos', 'Seguridad', 'Activo', 'https://mdd-v2.web.app', false, 'Vecinos de la zona norte de Mar del Plata',
   'Mapa colaborativo donde los vecinos cargan los hechos de inseguridad que sufrieron o vieron. Nació en un grupo de WhatsApp de la zona norte y busca cubrir toda la ciudad.',
   'Collaborative map where residents log crimes they suffered or witnessed. It started in a WhatsApp group in the north of the city and aims to cover all of Mar del Plata.'),
  -- Colectar: https://colectar.ar ;
  -- https://bichosdecampo.com/ciencia-ciudadana-y-tecnologia-en-cordoba-lanzaron-una-aplicacion-para-registrar-lluvias-y-niveles-de-napas-desde-el-celular/ (13/10/2026)
  ('colectar', 'Colectar', 'cordoba', 'Provincia de Córdoba', false, 'Ciencia ciudadana', 'Ambiente', 'Activo', 'https://colectar.ar', false, 'Proyecto MATTEO, con Omixom y la Red de Monitoreo de Aguas Subterráneas',
   'Red colaborativa de pluviómetros: productores, escuelas e instituciones cargan desde el celular la lluvia, el granizo y el nivel de las napas donde no hay estaciones automáticas.',
   'Collaborative rain gauge network: farmers, schools and institutions log rainfall, hail and groundwater levels from their phones where there are no automatic stations.'),
  -- Seguimiento Legislativo: https://nancyyalilabufe.github.io/seguimiento-legislativo/ (9.990 expedientes,
  -- el último del 16/12/2026) ; https://github.com/nancyyalilabufe/seguimiento-legislativo
  ('seguimiento-legislativo-catamarca', 'Seguimiento Legislativo de Catamarca', 'catamarca', 'Provincia de Catamarca', false, 'Espacio político', 'Transparencia', 'Activo', 'https://nancyyalilabufe.github.io/seguimiento-legislativo/', false, 'Despacho del diputado provincial Exequiel Moreno (desarrollo: Nancy Yalila Bufe)',
   'Registro de los proyectos que entran a la Cámara de Diputados de Catamarca, actualizado solo cada día. Casi 10.000 expedientes para buscar por palabra, año, estado y autor.',
   'Record of the bills filed in the Catamarca Chamber of Deputies, updated automatically every day. Almost 10,000 files searchable by keyword, year, status and author.'),
  -- Fideicomiso Minero: https://fideicomiso.catamarca.gob.ar ;
  -- https://www.elancasti.com.ar/politica-y-economia/catamarca-lanzo-un-portal-consultar-las-obras-financiadas-regalias-mineras-n626377 (19/11/2026)
  ('fideicomiso-minero-catamarca', 'Fideicomiso Minero de Catamarca', 'catamarca', 'Provincia de Catamarca', false, 'Gobierno', 'Transparencia', 'Activo', 'https://fideicomiso.catamarca.gob.ar', true, 'Gobierno de Catamarca',
   'Portal para seguir en qué obras se usan las regalías mineras de Catamarca, con mapa de obras, tablero de indicadores, flujo de fondos y datos abiertos para descargar.',
   'Portal to follow which public works are funded by Catamarca''s mining royalties, with a works map, indicator dashboard, flow of funds and downloadable open data.'),
  -- ALI: https://www.legislaturadetucuman.gob.ar/agenteLegislativoInteligente ;
  -- https://viapais.com.ar/tucuman/ali-ia-explica-leyes-tucuman_0_VbjkXfbO1P.html (20/10/2026)
  ('ali-legislatura-tucuman', 'ALI (Agente Legislativo Inteligente)', 'tucuman', 'Provincia de Tucumán', false, 'Gobierno', 'Inteligencia artificial', 'Activo', 'https://www.legislaturadetucuman.gob.ar/agenteLegislativoInteligente', false, 'Legislatura de Tucumán y Facultad de Derecho de la UNT',
   'Asistente de IA que encuentra y explica en lenguaje claro las leyes de Tucumán y avisa si una norma cambió o se derogó. Responde solo con lo que está en el Digesto Jurídico.',
   'AI assistant that finds and explains Tucumán''s laws in plain language and flags when a law was amended or repealed. It only answers from the official legal digest.'),
  -- Foro de Ideas: https://www.legislaturadetucuman.gob.ar/foroDeIdeas ;
  -- https://www.lagaceta.com.ar/nota/1138616/politica/que-foro-ideas-nuevo-canal-legislatura.html (27/5/2026)
  ('foro-de-ideas-tucuman', 'Foro de Ideas', 'tucuman', 'Provincia de Tucumán', false, 'Gobierno', 'Participación', 'Activo', 'https://www.legislaturadetucuman.gob.ar/foroDeIdeas', false, 'Legislatura de Tucumán',
   'Canal de la Legislatura de Tucumán para que vecinos e instituciones propongan ideas que pueden volverse proyectos de ley. Si se admite, quien la mandó la expone en la comisión.',
   'Tucumán Legislature channel for residents and institutions to propose ideas that can become bills. If accepted, the proposer presents it to the committee.'),
  -- Participación Ciudadana Jujuy: https://ciudadana.legislaturajujuy.gov.ar (último anteproyecto: 15/4/2026) ;
  -- https://www.todojujuy.com/jujuy/la-legislatura-presento-la-plataforma-participacion-ciudadana-n280713 (13/10/2025)
  ('participacion-legislatura-jujuy', 'Participación Ciudadana de la Legislatura de Jujuy', 'jujuy', 'Provincia de Jujuy', false, 'Gobierno', 'Participación', 'Sin novedades', 'https://ciudadana.legislaturajujuy.gov.ar', false, 'Legislatura de Jujuy',
   'Plataforma de la Legislatura de Jujuy para leer anteproyectos de ley y dejarles aportes, con ingreso por Mi Argentina. El último anteproyecto publicado es de abril de 2026.',
   'Jujuy Legislature platform to read draft bills and comment on them, with Mi Argentina login. The latest draft was published in April 2026.'),
  -- Boleta Justa: https://maxxyguti3rr3z.github.io/boleta-justa-web/ ;
  -- https://github.com/MaxxyGuti3rr3z/boleta-justa-web (creado el 23/11/2026)
  ('boleta-justa', 'Boleta Justa', 'jujuy', 'Provincia de Jujuy', false, 'Vecinos', 'Transparencia', 'Activo', 'https://maxxyguti3rr3z.github.io/boleta-justa-web/', false, 'Maximiliano B. Gutierrez',
   'Revisa las facturas de luz de EJESA contra los cuadros tarifarios oficiales y explica la boleta en lenguaje llano. Corre en el navegador: el PDF no se sube a ningún lado.',
   'Checks EJESA electricity bills against the official rate tables and explains the bill in plain language. It runs in the browser: the PDF is never uploaded.'),
  -- Tablero fiscal de Misiones: https://rjschlindwein.github.io/misiones-fiscal/ ;
  -- https://github.com/rjschlindwein/misiones-fiscal (versión 2.1, agosto de 2026, CC BY 4.0)
  ('tablero-fiscal-misiones', 'Tablero fiscal de Misiones', 'misiones', 'Provincia de Misiones', false, 'Vecinos', 'Datos abiertos', 'Sin novedades', 'https://rjschlindwein.github.io/misiones-fiscal/', true, 'Javier Schlindwein',
   'Base de datos abierta y tablero sobre las finanzas públicas de Misiones: empleo público desde 1987, gasto ejecutado y presupuesto hasta 2027. Cada cifra lleva al documento oficial.',
   'Open database and dashboard on Misiones public finances: public employment since 1987, actual spending and budgets through 2027. Every figure links to the official document.'),
  -- Firulapp: https://firulapp.org ;
  -- https://agenfor.com.ar/2026/06/crearon-una-plataforma-gratuita-para-ayudar-a-encontrar-a-mascotas-perdidas-y-adoptar-animales/ (1/6/2026)
  ('firulapp', 'Firulapp', 'chaco', 'Resistencia', false, 'Vecinos', 'Animales', 'Activo', 'https://firulapp.org', false, 'Alejo Recalde',
   'Plataforma gratuita para publicar animales en adopción, avisar de mascotas perdidas y pedir ayuda para fundaciones. Funciona en Resistencia, Formosa y Corrientes.',
   'Free platform to post animals for adoption, report lost pets and ask for help for animal shelters. It works in Resistencia, Formosa and Corrientes.'),
  -- BariRecicla: https://barirecicla.vercel.app ;
  -- https://www.anbariloche.com.ar/noticias/2026/12/15/125419-barirecicla-la-web-app-nacida-junto-al-reclamo-del-cierre-del-vertedero-que-ya-guia-a-mas-de-900-vecinos-hacia-el-reciclaje
  ('barirecicla', 'BariRecicla', 'rio-negro', 'San Carlos de Bariloche', false, 'Vecinos', 'Ambiente', 'Activo', 'https://barirecicla.vercel.app', false, 'Vecinos de Bariloche',
   'Mapa de los puntos donde llevar reciclables en Bariloche, con filtro por barrio, buscador por material y guías para electrónicos, aceite y pilas. Anda sin conexión.',
   'Map of drop-off points for recyclables in Bariloche, with a neighborhood filter, search by material and guides for electronics, cooking oil and batteries. Works offline.'),
  -- Mi Calle: https://www.comodoro.gov.ar/reclamosmicalle/ (publicada el 6/8/2026) ;
  -- https://cholilaonline.ar/2026/08/baches-luz-y-agua-comodoro-lanzo-mi-calle-la-plataforma-para-hacer-reclamos-urbanos-desde-el-celular.html
  ('mi-calle-comodoro', 'Mi Calle', 'chubut', 'Comodoro Rivadavia', false, 'Gobierno', 'Reclamos', 'Activo', 'https://www.comodoro.gov.ar/reclamosmicalle/', false, 'Municipalidad de Comodoro Rivadavia',
   'Para reportar baches, pérdidas de agua, luces apagadas y veredas rotas con foto y ubicación. Los reclamos se ordenan por cercanía y cantidad de reportes, y avisa por WhatsApp.',
   'To report potholes, water leaks, broken streetlights and sidewalks with a photo and location. Reports are prioritized by proximity and volume, with WhatsApp updates.'),
  -- Vi Un Abejorro: https://www.abejorros.ar ;
  -- https://www.rionegro.com.ar/ciencia/como-buscan-salvar-al-abejorro-mas-grande-del-mundo-3989721/ (2/2/2025)
  ('vi-un-abejorro', 'Vi Un Abejorro', null, 'Alcance nacional', true, 'Ciencia ciudadana', 'Biodiversidad', 'Sin novedades', 'https://www.abejorros.ar', false, 'Grupo EcoPol del INIBIOMA (CONICET-UNCo)',
   'Mapa de los abejorros de la Argentina armado con fotos que manda la gente. Sigue la caída del mangangá nativo y el avance de los abejorros europeos invasores.',
   'Map of Argentina''s bumblebees built from photos sent by the public. It tracks the decline of the native giant bumblebee and the spread of invasive European species.')
  ) as v(slug, name, province_id, place, is_national, tipo, tema, status, url, open_data, maker,
         description, description_en)
 where not exists (
   select 1 from projects p
    where p.slug = v.slug or lower(rtrim(p.url, '/')) = lower(rtrim(v.url, '/')));

-- Mi Corrientes estaba como Prototipo y sin link: se lanzó el 10/12/2026 en corrientes.gob.ar, con
-- la identidad digital MiCorrientes y el asistente Lito (chat.lito.gob.ar).
-- https://www.perfil.com/nea/lanzaron-micorrientes-y-lito-primer-asistente-con-ia-como-funciona-el-nuevo-ecosistema-digital-provincial-aKK8S6k6AEop
update projects
   set status = 'Activo', url = 'https://corrientes.gob.ar', reviewed_on = date '2026-12-17',
       description = 'Plataforma provincial con más de 45 trámites de 16 organismos, la identidad digital MiCorrientes para hacerlos con un solo usuario y Lito, un asistente con IA que guía consultas y trámites.',
       description_en = 'Provincial platform with over 45 procedures from 16 agencies, the MiCorrientes digital ID to do them with a single account, and Lito, an AI assistant that guides questions and procedures.'
 where slug = 'mi-corrientes' and status = 'Prototipo' and url is null;

-- El portal de datos de Salta se relanzó el 20/11/2026 como "Portal de Datos Inteligente", con más de
-- 100 conjuntos de datos y el asistente Databot. Mismo link: se actualiza la ficha, no se suma otra.
update projects
   set reviewed_on = date '2026-12-17',
       description = 'Datos abiertos de la provincia de Salta: más de 100 conjuntos de datos de organismos provinciales, con Databot, un asistente con IA para consultarlos en lenguaje natural.',
       description_en = 'Open data from Salta Province: over 100 datasets from provincial agencies, with Databot, an AI assistant to query them in plain language.'
 where slug = 'portal-de-datos-de-salta'
   and description = 'Catálogo de datos abiertos de la provincia de Salta, con indicadores de uso del portal.';

insert into organizations (slug, name, kind) values
  ('fundar', 'Fundar', 'ONG'),
  ('legislatura-de-la-ciudad-de-buenos-aires', 'Legislatura de la Ciudad de Buenos Aires', 'Gobierno'),
  ('gobierno-de-catamarca', 'Gobierno de Catamarca', 'Gobierno'),
  ('legislatura-de-tucuman', 'Legislatura de Tucumán', 'Gobierno'),
  ('universidad-nacional-de-tucuman', 'Universidad Nacional de Tucumán', 'Universidad'),
  ('legislatura-de-jujuy', 'Legislatura de Jujuy', 'Gobierno'),
  ('municipalidad-de-comodoro-rivadavia', 'Municipalidad de Comodoro Rivadavia', 'Gobierno')
on conflict (slug) do nothing;

insert into project_organizations (project_id, organization_id)
select p.id, o.id
  from (values
  ('fundar', 'argendata'),
  ('conicet', 'restaura-tu-tala-amigo'),
  ('legislatura-de-la-ciudad-de-buenos-aires', 'participacion-legislatura-portena'),
  ('gobierno-de-la-provincia-de-buenos-aires', 'mapainversiones-pba'),
  ('municipio-de-bahia-blanca', 'alerta-bahia'),
  ('gobierno-de-catamarca', 'fideicomiso-minero-catamarca'),
  ('legislatura-de-tucuman', 'ali-legislatura-tucuman'),
  ('universidad-nacional-de-tucuman', 'ali-legislatura-tucuman'),
  ('legislatura-de-tucuman', 'foro-de-ideas-tucuman'),
  ('legislatura-de-jujuy', 'participacion-legislatura-jujuy'),
  ('municipalidad-de-comodoro-rivadavia', 'mi-calle-comodoro'),
  ('conicet', 'vi-un-abejorro'),
  ('universidad-nacional-del-comahue', 'vi-un-abejorro')
  ) as v(org, project)
  join organizations o on o.slug = v.org
  join projects p on p.slug = v.project
on conflict do nothing;
