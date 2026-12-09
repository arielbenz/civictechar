-- Cobertura: 51 proyectos que faltaban en el mapa, del relevamiento del 8/12/2026. Las fuentes fueron
-- el Civic Tech Field Guide, los portales de datos municipales y provinciales, las apps municipales,
-- los proyectos de organizaciones conocidas y búsquedas por tema (ver docs/roadmap.md, etapa 1).
-- Cada fila lleva arriba la evidencia: la propia web, una nota o la API del portal (cantidad de datasets
-- y fecha del último que se actualizó). Todos los links se abrieron ese día. Los tres archivados con el
-- dominio caído apuntan a su copia en web.archive.org. Gestión Ciudadana Villa Mercedes queda sin link:
-- la app existe, según la prensa, pero no se encontró el de la tienda; en la ficha aparece "Sumá el link".
-- Entran publicados y revisados ese día. Si ya hay un proyecto con el mismo slug o el mismo link, no se
-- carga: la migración no duplica nada.

insert into projects (slug, name, province_id, place, is_national, tipo, tema, status, url, repo_url,
                      open_data, maker, description, description_en, reviewed_on, review)
select v.slug, v.name, v.province_id, v.place, v.is_national, v.tipo::project_type, v.tema,
       v.status::project_status, v.url, v.repo_url, v.open_data, v.maker, v.description,
       v.description_en, date '2026-12-08', 'publicado'
  from (values
  -- Monitor Presupuestario: https://www.mercado.com.ar/economia-y-politica/acij-actualiza-el-monitor-presupuestario-con-mas-funciones-y-datos-historicos-disponibles (versión nueva, 10/11/2025)
  ('monitor-presupuestario', 'Monitor Presupuestario', null, 'Alcance nacional', true, 'ONG', 'Transparencia', 'Activo', 'https://monitorpresupuestario.acij.org.ar', null, true, 'ACIJ',
   'Muestra el presupuesto nacional desde 1995, con la ejecución mensual y partidas comparables en valores reales, para seguir el gasto público.',
   'Shows Argentina''s national budget since 1995, with monthly execution and line items in real terms, to follow public spending.'),
  -- Datos Argentina: API CKAN: 1287 datasets, último actualizado el 7/12/2026
  ('datos-argentina', 'Datos Argentina', null, 'Alcance nacional', true, 'Gobierno', 'Datos abiertos', 'Activo', 'https://datos.gob.ar', null, true, 'Gobierno nacional',
   'Portal nacional de datos abiertos: datasets de organismos del Estado nacional para descargar y reutilizar.',
   'National open data portal: datasets from federal agencies to download and reuse.'),
  -- Presupuesto Abierto: https://www.presupuestoabierto.gob.ar/sici/ (responde)
  ('presupuesto-abierto', 'Presupuesto Abierto', null, 'Alcance nacional', true, 'Gobierno', 'Transparencia', 'Activo', 'https://www.presupuestoabierto.gob.ar/sici/', null, true, 'Ministerio de Economía de la Nación',
   'Publica el presupuesto nacional y su ejecución con visualizaciones y datos descargables.',
   'Publishes the national budget and its execution, with charts and downloadable data.'),
  -- Portal de Datos Justicia Argentina: API CKAN: 63 datasets, último actualizado el 4/12/2026
  ('portal-de-datos-justicia-argentina', 'Portal de Datos Justicia Argentina', null, 'Alcance nacional', true, 'Gobierno', 'Datos abiertos', 'Activo', 'https://datos.jus.gob.ar', null, true, 'Ministerio de Justicia de la Nación',
   'Datos abiertos del sistema de justicia: registros, sociedades de la IGJ, estadísticas judiciales y más.',
   'Open data from the justice system: registries, companies filed with the IGJ, court statistics and more.'),
  -- Consulta Pública Argentina: https://consultapublica.argentina.gob.ar ("Plataforma de participación ciudadana de la República Argentina")
  ('consulta-publica-argentina', 'Consulta Pública Argentina', null, 'Alcance nacional', true, 'Gobierno', 'Participación', 'Activo', 'https://consultapublica.argentina.gob.ar', null, false, 'Gobierno nacional, con software de Democracia en Red',
   'Plataforma del Estado nacional para abrir proyectos y normas a comentarios de la ciudadanía antes de aprobarlos.',
   'Federal platform that opens draft rules and projects to public comment before they are approved.'),
  -- Datos Abiertos PBA: API CKAN: 105 datasets, último actualizado el 2/12/2026
  ('datos-abiertos-pba', 'Datos Abiertos PBA', 'buenos-aires', 'Provincia de Buenos Aires', false, 'Gobierno', 'Datos abiertos', 'Activo', 'https://catalogo.datos.gba.gob.ar', null, true, 'Gobierno de la Provincia de Buenos Aires',
   'Catálogo de datos abiertos de la provincia de Buenos Aires, con más de 100 datasets para descargar.',
   'Open data catalog of Buenos Aires Province, with more than 100 datasets to download.'),
  -- Datos Abiertos Ciudad de Corrientes: API CKAN: 71 datasets, último actualizado el 8/12/2026
  ('datos-abiertos-ciudad-de-corrientes', 'Datos Abiertos Ciudad de Corrientes', 'corrientes', 'Corrientes', false, 'Gobierno', 'Datos abiertos', 'Activo', 'https://datos.ciudaddecorrientes.gov.ar', null, true, 'Municipalidad de Corrientes',
   'Datasets del municipio de Corrientes sobre ambiente, desarrollo urbano, economía, salud y seguridad.',
   'Datasets from the city of Corrientes on environment, urban development, economy, health and safety.'),
  -- Portal de Datos de Salta: API CKAN: 107 datasets, último actualizado el 19/11/2026
  ('portal-de-datos-de-salta', 'Portal de Datos de Salta', 'salta', 'Provincia de Salta', false, 'Gobierno', 'Datos abiertos', 'Activo', 'https://datospublicos.salta.gob.ar', null, true, 'Gobierno de Salta',
   'Catálogo de datos abiertos de la provincia de Salta, con indicadores de uso del portal.',
   'Open data catalog of Salta Province, with usage statistics for the portal.'),
  -- Datos Abiertos Paraná: API CKAN: 72 datasets, último actualizado el 25/11/2026
  ('datos-abiertos-parana', 'Datos Abiertos Paraná', 'entre-rios', 'Paraná', false, 'Gobierno', 'Datos abiertos', 'Activo', 'https://datos.parana.gob.ar', null, true, 'Municipalidad de Paraná',
   'Portal de datos abiertos del municipio de Paraná, con más de 70 datasets para descargar.',
   'Open data portal of the city of Paraná, with more than 70 datasets to download.'),
  -- Datos Abiertos Entre Ríos: API CKAN: 123 datasets, último actualizado el 15/10/2026
  ('datos-abiertos-entre-rios', 'Datos Abiertos Entre Ríos', 'entre-rios', 'Provincia de Entre Ríos', false, 'Gobierno', 'Datos abiertos', 'Activo', 'https://datos.entrerios.gov.ar', null, true, 'Gobierno de Entre Ríos',
   'Catálogo de datos abiertos de la provincia de Entre Ríos: escalas salariales, presupuesto y otros.',
   'Open data catalog of Entre Ríos Province: salary scales, budget and more.'),
  -- Datos Abiertos Misiones: API CKAN: 38 datasets, último actualizado el 26/10/2026
  ('datos-abiertos-misiones', 'Datos Abiertos Misiones', 'misiones', 'Provincia de Misiones', false, 'Gobierno', 'Datos abiertos', 'Activo', 'https://datos.misiones.gob.ar', null, true, 'Gobierno de Misiones',
   'Catálogo de datos abiertos de la provincia de Misiones, para descargar y reutilizar.',
   'Open data catalog of Misiones Province, to download and reuse.'),
  -- Datos Abiertos Mendoza: API CKAN: 204 datasets, último actualizado el 28/8/2026
  ('datos-abiertos-mendoza', 'Datos Abiertos Mendoza', 'mendoza', 'Provincia de Mendoza', false, 'Gobierno', 'Datos abiertos', 'Activo', 'https://datosabiertos.mendoza.gov.ar', null, true, 'Gobierno de Mendoza',
   'Catálogo de datos abiertos de la provincia de Mendoza, con capas como colectores aluvionales.',
   'Open data catalog of Mendoza Province, with map layers such as flood drainage channels.'),
  -- Datos Abiertos Ciudad de Mendoza: API CKAN: 180 datasets, último actualizado el 4/3/2026
  ('datos-abiertos-ciudad-de-mendoza', 'Datos Abiertos Ciudad de Mendoza', 'mendoza', 'Mendoza', false, 'Gobierno', 'Datos abiertos', 'Activo', 'https://datos.ciudaddemendoza.gob.ar', null, true, 'Municipalidad de la Ciudad de Mendoza',
   'Datasets del municipio de la Ciudad de Mendoza, entre ellos la pauta publicitaria oficial.',
   'Datasets from the city of Mendoza, including government advertising spending.'),
  -- Presupuesto Participativo de Posadas: Edición 2026 en la web; https://posadas.gov.ar/2E6B1F5F0A4F7737CF96258E8680EF4E/noticiashow
  ('presupuesto-participativo-de-posadas', 'Presupuesto Participativo de Posadas', 'misiones', 'Posadas', false, 'Gobierno', 'Participación', 'Activo', 'https://presupuestoparticipativo.posadas.gob.ar', null, false, 'Municipalidad de Posadas',
   'Los vecinos proponen obras de infraestructura, las votan en línea y siguen en un mapa los proyectos ganadores.',
   'Residents propose infrastructure works, vote online and follow the winning projects on a map.'),
  -- Alem Participa: https://alemparticipa.gob.ar (edición 2026)
  ('alem-participa', 'Alem Participa', 'misiones', 'Leandro N. Alem', false, 'Gobierno', 'Participación', 'Activo', 'https://alemparticipa.gob.ar', null, false, 'Municipalidad de Leandro N. Alem',
   'Presupuesto participativo en línea: inscripción, proyectos del año, ganadores anteriores y padrón.',
   'Online participatory budgeting: sign-up, this year''s projects, past winners and the voter roll.'),
  -- Presupuesto Participativo de San Juan: Votación 2026 del 6/7 al 1/8, según la web
  ('presupuesto-participativo-de-san-juan', 'Presupuesto Participativo de San Juan', 'san-juan', 'San Juan', false, 'Gobierno', 'Participación', 'Activo', 'https://presupuestoparticipativo.municipiosanjuan.gob.ar', null, false, 'Municipalidad de la Ciudad de San Juan',
   'Votación en línea, por distrito, de las propuestas vecinales que se financian con el presupuesto municipal.',
   'Online voting, by district, on residents'' proposals funded by the city budget.'),
  -- Presupuesto Participativo de Vicente López: https://prensachica.com.ar/municipales/vicente_lopez/presupuesto-participativo-2025-vecinos-votan-entre-mas-de-180-proyectos/
  ('presupuesto-participativo-de-vicente-lopez', 'Presupuesto Participativo de Vicente López', 'buenos-aires', 'Vicente López', false, 'Gobierno', 'Participación', 'Activo', 'https://presupuestoparticipativo.vicentelopez.gov.ar', null, false, 'Municipalidad de Vicente López',
   'Los vecinos votan en línea durante octubre entre las propuestas presentadas para su barrio.',
   'Residents vote online every October among the proposals for their neighborhood.'),
  -- Presupuesto Participativo de la Ciudad de Mendoza: https://www.opengovpartnership.org/es/the-open-gov-challenge/mendoza-argentina-launch-a-digital-participatory-budget-program/ ; edición 2026-2027 en https://617.news/la-ciudad-lanza-el-presupuesto-participativo-2026-2027/
  ('presupuesto-participativo-de-la-ciudad-de-mendoza', 'Presupuesto Participativo de la Ciudad de Mendoza', 'mendoza', 'Mendoza', false, 'Gobierno', 'Participación', 'Activo', 'https://gobiernoabierto.ciudaddemendoza.gob.ar/pages/presupuesto/presupuesto-participativo.html', null, false, 'Municipalidad de la Ciudad de Mendoza',
   'Vecinos y organizaciones presentan, priorizan y votan proyectos de inversión pública en una plataforma digital.',
   'Residents and organizations submit, rank and vote on public investment projects on an online platform.'),
  -- RG-Reclama: https://www.eldiarionuevodia.com.ar/locales/un-vecino-creo-rg-reclama-que-ya-permite-cargar-reclamos-en-rio-gallegos-3983/ (27/6/2026)
  ('rg-reclama', 'RG-Reclama', 'santa-cruz', 'Río Gallegos', false, 'Vecinos', 'Reclamos', 'Activo', 'https://rgreclama.com', null, false, 'Juan Ignacio Vera',
   'Los vecinos publican baches, pérdidas de agua y otros problemas urbanos para que queden visibles en un solo lugar.',
   'Residents post potholes, water leaks and other city issues so they are visible in one place.'),
  -- ¿Cuándo llega?: https://ciudaddecorrientes.gov.ar/servicios/transporte/cu-ndo-llega
  ('cuando-llega', '¿Cuándo llega?', 'corrientes', 'Corrientes', false, 'Gobierno', 'Transporte', 'Activo', 'https://ciudaddecorrientes.gov.ar/servicios/transporte/cu-ndo-llega', null, false, 'Municipalidad de Corrientes',
   'Estima cuánto falta para que el colectivo llegue a una parada de la ciudad de Corrientes.',
   'Estimates how long until the bus reaches a stop in the city of Corrientes.'),
  -- COLE en tiempo real: https://www.neuquencapital.gov.ar/transporte/cole-en-tiempo-real/
  ('cole-en-tiempo-real', 'COLE en tiempo real', 'neuquen', 'Neuquén', false, 'Gobierno', 'Transporte', 'Activo', 'https://www.neuquencapital.gov.ar/transporte/cole-en-tiempo-real/', null, false, 'Municipalidad de Neuquén',
   'Mapa web con los colectivos urbanos y sus paradas en tiempo real, para planificar el viaje.',
   'Web map with city buses and their stops in real time, to plan your trip.'),
  -- Cuándo SUBO: https://www.lu22.com.ar/2026/07/23/tandil-ya-tiene-cuando-subo--la-app-que-permite-saber-cuando-llega-el-colectivo (julio de 2026)
  ('cuando-subo', 'Cuándo SUBO', null, 'Alcance nacional', true, 'Gobierno', 'Transporte', 'Activo', 'https://www.argentina.gob.ar/aplicaciones/cuandosubo', null, false, 'Gobierno nacional (SUBE)',
   'App que muestra en tiempo real cuándo llega el colectivo, por línea o parada, en las ciudades con SUBE.',
   'App showing in real time when the bus arrives, by line or stop, in cities that use the SUBE card.'),
  -- VL147: https://www.vicentelopez.gov.ar/vl147
  ('vl147', 'VL147', 'buenos-aires', 'Vicente López', false, 'Gobierno', 'Reclamos', 'Activo', 'https://www.vicentelopez.gov.ar/vl147', null, false, 'Municipalidad de Vicente López',
   'App para hacer pedidos y reclamos al municipio de Vicente López y seguir su estado desde el celular.',
   'App to file requests and complaints with the city of Vicente López and track them from your phone.'),
  -- SMT en Datos: https://smtendatos.gob.ar/presentacion-del-portal-de-datos-abiertos-de-la-ciudad/
  ('smt-en-datos', 'SMT en Datos', 'tucuman', 'San Miguel de Tucumán', false, 'Gobierno', 'Datos abiertos', 'Activo', 'https://smtendatos.gob.ar', null, true, 'Municipalidad de San Miguel de Tucumán',
   'Portal de datos abiertos de la capital tucumana para transparentar la gestión municipal.',
   'Open data portal of San Miguel de Tucumán, to make city management more transparent.'),
  -- Datos Abiertos Jujuy: https://datos.gajujuy.gob.ar (responde)
  ('datos-abiertos-jujuy', 'Datos Abiertos Jujuy', 'jujuy', 'Provincia de Jujuy', false, 'Gobierno', 'Datos abiertos', 'Activo', 'https://datos.gajujuy.gob.ar', null, true, 'Gobierno de Jujuy (Dirección de Transparencia y Gobierno Abierto)',
   'Portal de datos abiertos del gobierno de Jujuy, para descargar y reutilizar.',
   'Open data portal of the Jujuy provincial government, to download and reuse.'),
  -- CapitalDatos: https://capitaldatos.apps.cc.gob.ar/Pdfs/ESTRATEGIA-DE-DATOS-SFVC.pdf
  ('capitaldatos', 'CapitalDatos', 'catamarca', 'San Fernando del Valle de Catamarca', false, 'Gobierno', 'Datos abiertos', 'Activo', 'https://capitaldatos.apps.cc.gob.ar', null, true, 'Municipalidad de San Fernando del Valle de Catamarca',
   'Datos municipales por área, información geográfica y visualizaciones demográficas de la capital catamarqueña.',
   'City data by area, geographic information and population charts for the capital of Catamarca.'),
  -- Banco de Datos de Río Grande: https://www.riogrande.gob.ar/observatorio-estadistico/banco-municipal-de-datos-interactivo/
  ('banco-de-datos-de-rio-grande', 'Banco de Datos de Río Grande', 'tierra-del-fuego', 'Río Grande', false, 'Gobierno', 'Datos abiertos', 'Activo', 'https://www.riogrande.gob.ar/observatorio-estadistico/banco-municipal-de-datos-interactivo/', null, true, 'Municipio de Río Grande (Subsecretaría de Innovación Pública)',
   'Tableros con datos sociodemográficos y socioeconómicos de Río Grande: pobreza, empleo, construcción y turismo.',
   'Dashboards with social and economic data for Río Grande: poverty, employment, construction and tourism.'),
  -- Datos Abiertos Godoy Cruz: https://www.losandes.com.ar/espacio-institucional/puntaje-perfecto-godoy-cruz-primero-en-el-ranking-de-las-ciudades-mas-transparentes-del-pais
  ('datos-abiertos-godoy-cruz', 'Datos Abiertos Godoy Cruz', 'mendoza', 'Godoy Cruz', false, 'Gobierno', 'Datos abiertos', 'Activo', 'https://datos.godoycruz.gob.ar', null, true, 'Municipalidad de Godoy Cruz',
   'Portal de datos abiertos del municipio de Godoy Cruz, para descargar y reutilizar.',
   'Open data portal of the city of Godoy Cruz, to download and reuse.'),
  -- Datos Abiertos Luján de Cuyo: https://fundacionpad.org.ar/novedades/cada-vez-mas-municipios-amplian-sus-plataformas-de-datos-abiertos/
  ('datos-abiertos-lujan-de-cuyo', 'Datos Abiertos Luján de Cuyo', 'mendoza', 'Luján de Cuyo', false, 'Gobierno', 'Datos abiertos', 'Activo', 'https://datos.lujandecuyo.gob.ar', null, true, 'Municipalidad de Luján de Cuyo',
   'Datos públicos del municipio de Luján de Cuyo, de acceso libre.',
   'Public data from the city of Luján de Cuyo, freely available.'),
  -- Gobierno Abierto Córdoba: https://infonegocios.info/amp/ciudad-informa/la-ciudad-de-cordoba-vuelve-a-encabezar-el-indice-de-datos-abiertos-del-pais
  ('gobierno-abierto-cordoba', 'Gobierno Abierto Córdoba', 'cordoba', 'Córdoba', false, 'Gobierno', 'Datos abiertos', 'Activo', 'https://gobiernoabierto.cordoba.gob.ar', null, true, 'Municipalidad de Córdoba',
   'Portal municipal con datos abiertos e información de gestión de la ciudad de Córdoba.',
   'City portal with open data and management information for the city of Córdoba.'),
  -- Datos Abiertos Neuquén: API CKAN: 15 datasets, último actualizado el 18/11/2025
  ('datos-abiertos-neuquen', 'Datos Abiertos Neuquén', 'neuquen', 'Provincia del Neuquén', false, 'Gobierno', 'Datos abiertos', 'Activo', 'https://portaldatosabiertos.neuquen.gov.ar', null, true, 'Gobierno del Neuquén',
   'Datos abiertos de la provincia del Neuquén, entre ellos las obras públicas ejecutadas y en ejecución.',
   'Open data from Neuquén Province, including completed and ongoing public works.'),
  -- Georef API: https://github.com/datosgobar/georef-ar-api (actualizado el 29/11/2026). Ojo: el 8/12/2026 apis.datos.gob.ar/georef devolvió error 521
  ('georef-api', 'Georef API', null, 'Alcance nacional', true, 'Gobierno', 'Datos abiertos', 'Activo', 'https://datosgobar.github.io/georef-ar-api/', 'https://github.com/datosgobar/georef-ar-api', true, 'Datos Argentina (gobierno nacional)',
   'API pública que normaliza y georreferencia provincias, municipios, calles y direcciones de la Argentina.',
   'Public API that normalizes and geocodes Argentina''s provinces, municipalities, streets and addresses.'),
  -- Gobernantes.info: https://gobernantes.info (también tiene México y Colombia)
  ('gobernantes-info', 'Gobernantes.info', null, 'Alcance nacional', true, 'ONG', 'Transparencia', 'Activo', 'https://gobernantes.info/ar/', null, true, 'Abrimos.Info y Socialtic',
   'Datos verificados de candidaturas y gobernantes argentinos para comparar y contrarrestar la desinformación.',
   'Verified data on Argentine candidates and officials, to compare them and counter disinformation.'),
  -- Transparencia del Consejo de la Magistratura: https://app.civictech.guide/p?recordId=recn4eBauprctWoF3
  ('transparencia-del-consejo-de-la-magistratura', 'Transparencia del Consejo de la Magistratura', null, 'Alcance nacional', true, 'Gobierno', 'Transparencia', 'Activo', 'https://consejomagistratura.gov.ar/index.php/transparencia-y-participacion-ciudadana/', null, false, 'Consejo de la Magistratura de la Nación',
   'Publica en formato accesible información del Consejo, como concursos y gestión, y canales de participación ciudadana.',
   'Publishes information on the Judicial Council, such as judge selection contests, and channels for public participation.'),
  -- Padrón de femicidios y travesticidios: https://lavaca.org/observatorio-de-violencia-patriarcal/informe-noviembre-del-observatorio-lucia-perez-la-maquina-femicida-se-acelero/ (informe al 24/11/2026)
  ('padron-de-femicidios-y-travesticidios', 'Padrón de femicidios y travesticidios', null, 'Alcance nacional', true, 'ONG', 'Seguridad', 'Activo', 'https://observatorioluciaperez.org/padron-de-femicidios-y-travesticidios-observatorio-lucia-perez-2/', null, false, 'Observatorio Lucía Pérez (lavaca)',
   'Registro diario y consultable de femicidios y travesticidios en la Argentina, con datos de cada caso y su estado judicial.',
   'Daily, searchable record of femicides and travesticides in Argentina, with details of each case and its court status.'),
  -- Mapa Inclusivo: https://www.mapainclusivo.ar (© 2026, "Beta 1.0")
  ('mapa-inclusivo', 'Mapa Inclusivo', null, 'Alcance nacional', true, 'Emprendimiento', 'Inclusión', 'Activo', 'https://www.mapainclusivo.ar', null, false, 'Asteroid y RockingData',
   'Mapa colaborativo de lugares accesibles y espacios de apoyo para personas con discapacidad en todo el país.',
   'Collaborative map of accessible places and support spaces for people with disabilities across the country.'),
  -- MapBiomas Argentina: https://plataforma.mapbiomas.org/projects/mapbiomas/argentina
  ('mapbiomas-argentina', 'MapBiomas Argentina', null, 'Alcance nacional', true, 'ONG', 'Ambiente', 'Activo', 'https://argentina.mapbiomas.org', null, true, 'Red MapBiomas Argentina',
   'Mapas anuales abiertos de uso y cobertura del suelo en la Argentina, para seguir desmontes y cambios del territorio.',
   'Open yearly maps of land use and land cover in Argentina, to track deforestation and changes in the territory.'),
  -- OpenArg: https://www.elobservador.com/argentina/sociedad/openarg-la-inteligencia-artificial-que-convierte-los-datos-publicos-argentina-respuestas-cualquier-ciudadano-n6038104 ; https://tekiosmag.com/2026/03/20/openarg-la-plataforma-de-ia-que-convierte-los-datos-publicos-de-argentina-en-respuestas-para-cualqu
  ('openarg', 'OpenArg', null, 'Alcance nacional', true, 'ONG', 'Inteligencia artificial', 'Activo', 'https://openarg.org', null, true, 'Colossus Lab',
   'Chat con IA y tableros para consultar más de 33.000 datasets oficiales argentinos, citando la fuente de cada dato.',
   'AI chat and dashboards to query more than 33,000 official Argentine datasets, citing the source of each figure.'),
  -- Calculadora de alquileres: https://chequeado.com/calculadoradealquileres
  ('calculadora-de-alquileres', 'Calculadora de alquileres', null, 'Alcance nacional', true, 'ONG', 'Vivienda y barrios', 'Activo', 'https://chequeado.com/calculadoradealquileres', null, true, 'Chequeado',
   'Calcula el aumento de un alquiler con cinco índices (ICL, IPC, Casa Propia, RIPTE y dólar) a partir del monto y la fecha de inicio.',
   'Calculates a rent increase with five indexes (ICL, CPI, Casa Propia, RIPTE and the dollar) from the amount and start date.'),
  -- El Explorador: https://chequeado.com/el-explorador
  ('el-explorador', 'El Explorador', null, 'Alcance nacional', true, 'ONG', 'Desinformación', 'Activo', 'https://chequeado.com/el-explorador', null, false, 'Chequeado',
   'Chatbot que responde consultas con la información verificada que publicó Chequeado.',
   'Chatbot that answers questions using the fact-checked information Chequeado has published.'),
  -- #MeRepresenta: https://www.lasillavacia.com/?p=422703 ; https://www.forbesargentina.com/innovacion/elecciones-2021-lanzan-una-plataforma-interactiva-informacion-todos-candidatos-n9669
  ('merepresenta', '#MeRepresenta', null, 'Alcance nacional', true, 'ONG', 'Participación', 'Pausado', 'https://merepresenta.info', null, false, 'Democracia en Red, con Directorio Legislativo y Poder Ciudadano',
   'Compara propuestas y perfiles de candidatos para que cada votante encuentre quién lo representa. La última edición fue en 2023.',
   'Compares candidates'' proposals and profiles so each voter can find who represents them. The last edition was in 2023.'),
  -- Datos Abiertos Tucumán: https://datos.tucuman.gob.ar (© 2019; datos de sentencias hasta el 31/7/2018)
  ('datos-abiertos-tucuman', 'Datos Abiertos Tucumán', 'tucuman', 'Provincia de Tucumán', false, 'Gobierno', 'Datos abiertos', 'Pausado', 'https://datos.tucuman.gob.ar', null, true, 'Gobierno de Tucumán',
   'Portal provincial con datos de expedientes, sentencias y otras áreas del gobierno tucumano.',
   'Provincial portal with data on case files, court rulings and other areas of the Tucumán government.'),
  -- Datos Abiertos Chaco: API CKAN: 9 datasets, último actualizado el 1/12/2023
  ('datos-abiertos-chaco', 'Datos Abiertos Chaco', 'chaco', 'Provincia del Chaco', false, 'Gobierno', 'Datos abiertos', 'Pausado', 'https://datosabiertos.chaco.gob.ar', null, true, 'Gobierno del Chaco',
   'Portal de datos abiertos de la provincia del Chaco. El último dataset se actualizó en 2023.',
   'Open data portal of Chaco Province. Its latest dataset was updated in 2023.'),
  -- Leyes Abiertas: Respuesta 403 el 8/12/2026; copia archivada: https://web.archive.org/web/20241215234457/https://leyesabiertas.hcdn.gob.ar/ ; https://medium.com/multitudes/leyes-abiertas-38249baa7e75
  ('leyes-abiertas', 'Leyes Abiertas', null, 'Alcance nacional', true, 'Gobierno', 'Participación', 'Pausado', 'https://leyesabiertas.hcdn.gob.ar', null, false, 'Cámara de Diputados de la Nación, con Democracia en Red',
   'Los diputados abrían sus proyectos de ley para que la ciudadanía los comentara antes de tratarlos.',
   'Members of Congress opened their bills so the public could comment on them before debate.'),
  -- Reverso: La web dice "Sitio en mantenimiento"; https://app.civictech.guide/p?recordId=reccdjHimJAZfnTGk
  ('reverso', 'Reverso', null, 'Alcance nacional', true, 'ONG', 'Desinformación', 'Pausado', 'https://reversoar.com', null, false, 'Alianza de medios argentinos',
   'Proyecto colaborativo de medios de todo el país contra la desinformación en campañas electorales.',
   'Collaborative project of media outlets across the country against disinformation during election campaigns.'),
  -- ¿A qué precio?: https://web.archive.org/web/20210415080545/https://chequeado.com/aqueprecio/ (en la CTFG figura como inactivo)
  ('a-que-precio', '¿A qué precio?', null, 'Alcance nacional', true, 'ONG', 'Salud', 'Archivado', 'https://chequeado.com/aqueprecio/index-desktop.html', null, true, 'Chequeado',
   'Comparaba los precios que pagaban distintos organismos públicos por los mismos medicamentos.',
   'Compared the prices different public agencies paid for the same medicines.'),
  -- Quiero Mis Datos: El dominio no resuelve el 8/12/2026; https://app.civictech.guide/p?recordId=reckrekEIfmKAXceD
  ('quiero-mis-datos', 'Quiero Mis Datos', null, 'Alcance nacional', true, 'ONG', 'Trámites', 'Archivado', 'https://web.archive.org/web/20231209011600/https://quieromisdatos.adc.org.ar/', null, false, 'ADC (Asociación por los Derechos Civiles)',
   'Ayudaba a pedirles a las empresas los datos personales que guardan sobre cada persona, como permite la ley.',
   'Helped people request the personal data companies keep about them, as the law allows.'),
  -- PubliElectoral: El dominio no responde el 8/12/2026; https://app.civictech.guide/p?recordId=recg5kogClR48G8va
  ('publielectoral', 'PubliElectoral', null, 'Alcance nacional', true, 'ONG', 'Desinformación', 'Archivado', 'https://web.archive.org/web/20240131160335/https://publielectoral.adc.org.ar/', null, false, 'ADC (Asociación por los Derechos Civiles)',
   'Juntaba avisos electorales en redes sociales para analizar la publicidad política sin afectar la privacidad de los usuarios.',
   'Collected election ads on social media to analyze political advertising without compromising users'' privacy.'),
  -- Observatorio de Legislación en Libertad de Expresión: El dominio no responde el 8/12/2026; https://app.civictech.guide/p?recordId=recJ67Sak5DBvYaDb
  ('observatorio-de-legislacion-en-libertad-de-expresion', 'Observatorio de Legislación en Libertad de Expresión', null, 'Alcance nacional', true, 'Universidad', 'Transparencia', 'Archivado', 'https://web.archive.org/web/20250101075333/https://observatoriolegislativocele.com/', null, false, 'CELE (Universidad de Palermo)',
   'Base de leyes y proyectos de ley sobre libertad de expresión en América Latina, Argentina incluida.',
   'Database of laws and bills on freedom of expression in Latin America, including Argentina.'),
  -- Índice de Datos Abiertos de Ciudades: La web dice "archived project… no longer active". El índice sigue en otro sitio: https://buenosaires.gob.ar/gcaba_historico/noticias/buenos-aires-lidera-el-ranking-de-datos-abiertos-en-argentina (décima edición, agosto de 2025)
  ('indice-de-datos-abiertos-de-ciudades', 'Índice de Datos Abiertos de Ciudades', null, 'Alcance nacional', true, 'ONG', 'Datos abiertos', 'Archivado', 'http://ar-cities.survey.okfn.org', null, true, 'Fundación Conocimiento Abierto y Open Knowledge Foundation',
   'Evaluaba si 37 ciudades argentinas publicaban 407 conjuntos de datos clave en formato abierto (2013-2015).',
   'Assessed whether 37 Argentine cities published 407 key datasets in open formats (2013-2015).'),
  -- Gestión Ciudadana Villa Mercedes: https://www.villamercedes.info/gestion-ciudadana-la-app-que-permitira-realizar-reclamos-pagos-y-recibir-alertas-en-tiempo-real/ (9/12/2025)
  ('gestion-ciudadana-villa-mercedes', 'Gestión Ciudadana Villa Mercedes', 'san-luis', 'Villa Mercedes', false, 'Gobierno', 'Reclamos', 'Activo', null, null, false, 'Municipalidad de Villa Mercedes (desarrollo: Kaizen Software)',
   'App municipal para hacer reclamos con foto y ubicación, pagar tasas y recibir alertas de clima y de cortes.',
   'City app to file complaints with a photo and location, pay local fees and get weather and outage alerts.')
  ) as v(slug, name, province_id, place, is_national, tipo, tema, status, url, repo_url, open_data,
         maker, description, description_en)
 where not exists (
   select 1 from projects p
    where p.slug = v.slug or (v.url is not null and lower(rtrim(p.url, '/')) = lower(rtrim(v.url, '/'))));
