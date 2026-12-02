-- civictech.ar — datos iniciales (generado desde el prototipo, 2026-11-28)
-- Todo entra como 'publicado'. El estado ('Sin revisar' en la mayoría) es el del prototipo.

insert into provinces (id, name) values
  ('buenos-aires', 'Buenos Aires'),
  ('catamarca', 'Catamarca'),
  ('chaco', 'Chaco'),
  ('chubut', 'Chubut'),
  ('caba', 'Ciudad de Buenos Aires'),
  ('cordoba', 'Córdoba'),
  ('corrientes', 'Corrientes'),
  ('entre-rios', 'Entre Ríos'),
  ('formosa', 'Formosa'),
  ('jujuy', 'Jujuy'),
  ('la-pampa', 'La Pampa'),
  ('la-rioja', 'La Rioja'),
  ('mendoza', 'Mendoza'),
  ('misiones', 'Misiones'),
  ('neuquen', 'Neuquén'),
  ('rio-negro', 'Río Negro'),
  ('salta', 'Salta'),
  ('san-juan', 'San Juan'),
  ('san-luis', 'San Luis'),
  ('santa-cruz', 'Santa Cruz'),
  ('santa-fe', 'Santa Fe'),
  ('santiago-del-estero', 'Santiago del Estero'),
  ('tierra-del-fuego', 'Tierra del Fuego'),
  ('tucuman', 'Tucumán');

insert into open_data_portals (province_id, name, url) values
  ('caba', 'Buenos Aires Data', 'https://buenosaires.gob.ar/datosabiertos'),
  ('la-pampa', 'IDE Santa Rosa', null);

insert into projects
  (slug, name, province_id, place, is_national, tipo, tema, description, url, maker,
   status, reviewed_on, repo_url, open_data, review, featured_month) values
  ('cota-cero', 'Cota Cero', 'santa-fe', 'Santa Fe', false, 'Vecinos', 'Inundaciones', 'Traduce la altura del Paraná a un nivel de aviso para tu casa, con datos públicos del INA, Prefectura y el municipio.', 'https://cotacerosf.com', 'Un vecino', 'Activo', '2026-11-01', null, true, 'publicado', '2026-11-01'),
  ('santa-fe-pixelado', 'Santa Fe Pixelado', 'santa-fe', 'Santa Fe', false, 'Vecinos', 'Patrimonio', 'Maqueta 3D interactiva de la ciudad con una guía de lugares, del Puente Colgante a la Manzana Jesuítica.', 'https://santafepixelado.com', 'Ariel Benz', 'Activo', '2026-11-01', null, false, 'publicado', null),
  ('tiny-santa-fe', 'Tiny Santa Fe', 'santa-fe', 'Santa Fe', false, 'Vecinos', 'Patrimonio', 'Mapa ilustrado de la ciudad para recorrer sus lugares emblemáticos, con un desafío diario: cinco lugares nuevos para ubicar en el mapa.', 'https://tinysantafe.com', 'Nicolás Cavallin', 'Activo', '2026-12-02', null, false, 'publicado', null),
  ('santa-fe-mi-barrio', 'Santa Fe Mi Barrio', 'santa-fe', 'Santa Fe', false, 'Vecinos', 'Historia', 'La historia de los barrios, sus clubes y entidades, con un mapa por distritos.', 'https://santafemibarrio.com.ar', 'Fernando Pais', 'Sin revisar', null, null, false, 'publicado', null),
  ('caries-urbanas', 'Caries Urbanas', 'santa-fe', 'Santa Fe', false, 'Espacio político', 'Espacio urbano', 'Mapa colaborativo de inmuebles abandonados, con más de 400 relevados. Lo iniciaron dos estudiantes de la UNL.', 'https://cariesurbanas.com.ar', 'Encuentro', 'Activo', '2026-11-01', null, false, 'publicado', null),
  ('mapa-de-reclamos-ciudadanos', 'Mapa de Reclamos Ciudadanos', 'santa-fe', 'Santa Fe', false, 'Espacio político', 'Reclamos', 'Mapa colaborativo de baches, basura y alumbrado armado con reclamos de vecinos.', null, 'Concejales Mudallel y Fernández', 'Sin revisar', null, null, false, 'publicado', null),
  ('mapa-de-microbasurales', 'Mapa de microbasurales', 'santa-fe', 'Santa Fe', false, 'ONG', 'Ambiente', 'Mapa interactivo de los microbasurales de la ciudad.', null, 'RedCicladores', 'Sin revisar', null, null, false, 'publicado', null),
  ('geoportal-socio-territorial', 'Geoportal Socio-Territorial', 'santa-fe', 'Santa Fe', false, 'Universidad', 'Datos sociales', 'Herramienta web que reúne información sobre la población y la calidad de vida de Santa Fe.', null, 'FHUC · UNL', 'Sin revisar', null, null, true, 'publicado', null),
  ('yo-resuelvo', 'Yo Resuelvo', 'santa-fe', 'Santa Fe', false, 'Gobierno', 'Trabajo', 'Registro de oficios y habilidades para conectar a vecinos que necesitan un servicio con quienes lo ofrecen.', null, 'Concejo Municipal', 'Sin revisar', null, null, false, 'publicado', null),
  ('la-muni-en-tu-celu', 'La Muni en tu Celu', 'santa-fe', 'Santa Fe', false, 'Gobierno', 'Trámites', 'App municipal para trámites, avisos y participación. Desarrollada por la santafesina Crombie.', null, 'Municipalidad de Santa Fe', 'Sin revisar', null, null, false, 'publicado', null),
  ('caminos-de-la-villa', 'Caminos de la Villa', 'caba', 'CABA', false, 'ONG', 'Barrios populares', 'Mapas de los barrios populares porteños donde los vecinos reportan la falta de servicios y siguen las obras.', 'https://caminosdelavilla.org', 'ACIJ y Wingu', 'Activo', null, 'https://github.com/Winguweb/caminos-back', false, 'publicado', null),
  ('democracyos', 'DemocracyOS', 'caba', 'CABA', false, 'ONG', 'Participación', 'Plataforma para que la ciudadanía se informe, debata y vote propuestas públicas.', 'https://democracyos.org', 'Democracia en Red', 'Activo', null, 'https://github.com/DemocracyOS/democracyos', false, 'publicado', null),
  ('calidad-del-aire-en-escuelas-portenas', 'Calidad del aire en escuelas porteñas', 'caba', 'CABA', false, 'Ciencia ciudadana', 'Ambiente', 'Monitoreo de la calidad del aire en escuelas de la Ciudad.', null, 'Mapeo nacional de ciencia ciudadana', 'Sin revisar', null, null, false, 'publicado', null),
  ('reporta-ciudad', 'Reporta Ciudad', 'cordoba', 'Córdoba', false, 'Universidad', 'Reclamos', 'Mapeo colaborativo de problemas de la ciudad de Córdoba, en marcha desde 2017.', null, 'Universidad Católica de Córdoba', 'Sin revisar', null, null, false, 'publicado', null),
  ('app-ciudadana', 'App Ciudadana', 'cordoba', 'Córdoba', false, 'Gobierno', 'Reclamos', 'App municipal para reportar incidentes y reclamos, desarrollada junto a la cordobesa Muni Digital.', null, 'Municipalidad de Córdoba', 'Sin revisar', null, null, false, 'publicado', null),
  ('playas-sostenibles', 'Playas Sostenibles', 'buenos-aires', 'Mar del Plata', false, 'Ciencia ciudadana', 'Ambiente', 'Proyecto de ciencia ciudadana sobre las playas de Mar del Plata.', null, 'Mapeo nacional de ciencia ciudadana', 'Sin revisar', null, null, false, 'publicado', null),
  ('coact', 'CoAct', 'buenos-aires', 'Cuenca Matanza Riachuelo', false, 'Ciencia ciudadana', 'Ambiente', 'Ciencia ciudadana para la justicia ambiental en la Cuenca Matanza Riachuelo.', null, 'Mapeo nacional de ciencia ciudadana', 'Sin revisar', null, null, false, 'publicado', null),
  ('tucanes-en-mi-jujuy', 'Tucanes en mi Jujuy', 'jujuy', 'Jujuy', false, 'Ciencia ciudadana', 'Biodiversidad', 'Registro ciudadano de tucanes en la provincia.', null, 'Mapeo nacional de ciencia ciudadana', 'Sin revisar', null, null, false, 'publicado', null),
  ('geoportal-ciudadano', 'Geoportal Ciudadano', 'mendoza', 'Mendoza', false, 'Gobierno', 'Participación', 'Infraestructura digital para la participación ciudadana, presentada como herramienta de tecnología cívica.', null, 'Mendoza', 'Sin revisar', null, null, false, 'publicado', null),
  ('unidos-construimos', 'Unidos Construimos', 'santa-fe', 'Provincia de Santa Fe', false, 'Espacio político', 'Reclamos', 'Herramienta para canalizar reclamos, consultas y propuestas ante municipios y organismos.', null, 'Diputado José Corral', 'Sin revisar', null, null, false, 'publicado', null),
  ('mapa-de-calles-rotas-de-rosario', 'Mapa de calles rotas de Rosario', 'santa-fe', 'Rosario', false, 'Espacio político', 'Calles', 'Mapa interactivo para reportar baches y falta de luminarias con fotos. Surgió de un reclamo viral que etiquetó a la diputada Caren Tepp.', null, 'Ciudad Futura', 'Sin revisar', null, null, false, 'publicado', null),
  ('mapa-vecinal-del-delito', 'Mapa vecinal del delito', 'santa-fe', 'Rosario (zona sur)', false, 'Vecinos', 'Seguridad', 'Un grupo de vecinos armó en Google Maps un mapeo de los hechos de inseguridad del barrio.', null, 'Vecinos de zona sur', 'Sin revisar', null, null, false, 'publicado', null),
  ('rosario-participa', 'Rosario Participa', 'santa-fe', 'Rosario', false, 'Gobierno', 'Participación', 'Plataforma online de participación ciudadana construida con Decidim.', null, 'Municipalidad de Rosario', 'Activo', null, null, false, 'publicado', null),
  ('mapa-de-homenajes-a-malvinas', 'Mapa de homenajes a Malvinas', 'santa-fe', 'Rosario y región', false, 'Universidad', 'Memoria', 'Mapa colaborativo donde cualquiera sube fotos de monumentos, calles, placas y murales sobre Malvinas.', null, 'CONICET y UNR', 'Sin revisar', null, null, false, 'publicado', null),
  ('tucalerta', 'TucAlerta', 'tucuman', 'Tucumán', false, 'Vecinos', 'Seguridad', 'Alertas ciudadanas en tiempo real sobre un mapa, con votos y expiración a las 24 horas.', 'https://tucalerta.vercel.app', 'Gino Nacchio', 'Sin revisar', null, null, false, 'publicado', null),
  ('separapp', 'SeparApp', 'tucuman', 'Tucumán', false, 'Universidad', 'Reciclaje', 'App con mapa de puntos de recolección y calendario para separar residuos.', null, 'UTN Facultad Regional Tucumán', 'Sin revisar', null, null, false, 'publicado', null),
  ('ciudad-smt', 'Ciudad SMT', 'tucuman', 'San Miguel de Tucumán', false, 'Gobierno', 'Reclamos', 'App municipal para reclamos de arbolado, calles y alumbrado, y turnos.', null, 'Municipalidad de San Miguel de Tucumán', 'Sin revisar', null, null, false, 'publicado', null),
  ('salta-activa', 'Salta Activa', 'salta', 'Salta', false, 'Gobierno', 'Participación', 'App para la colaboración y participación ciudadana de los vecinos de la ciudad de Salta.', null, 'Ciudad de Salta', 'Sin revisar', null, null, false, 'publicado', null),
  ('cerca', 'CERCA', 'catamarca', 'San Fernando del Valle de Catamarca', false, 'Gobierno', 'Reclamos', 'Autogestión de reclamos enviando una foto geolocalizada desde el celular.', null, 'Municipalidad de la Capital', 'Sin revisar', null, null, false, 'publicado', null),
  ('vla-real', 'VLA Real', 'neuquen', 'Villa La Angostura', false, 'Vecinos', 'Reclamos', 'App para denunciar y mapear problemas urbanos; un dato se valida cuando dos o más vecinos coinciden en el lugar.', null, 'Vecinos de Villa La Angostura', 'Sin revisar', null, null, false, 'publicado', null),
  ('maiten', 'Maitén', 'neuquen', 'Neuquén', false, 'Gobierno', 'Espacios verdes', 'Plataforma de espacios verdes de la provincia.', null, 'COPADE', 'Sin revisar', null, null, false, 'publicado', null),
  ('mapa-tecnologico-rionegrino', 'Mapa Tecnológico Rionegrino', 'rio-negro', 'Río Negro', false, 'Gobierno', 'Economía del conocimiento', 'Mapa georreferenciado de organismos y empresas del ecosistema científico-tecnológico de la provincia.', null, 'Río Negro INNOVA, UNRN, UNCOMA y cooperativa ANIMUS', 'Sin revisar', null, null, false, 'publicado', null),
  ('mapa-de-la-solidaridad', 'Mapa de la solidaridad', 'chubut', 'Chubut', false, 'Universidad', 'Alimentación', 'Mapa para localizar merenderos, creado por investigadores de Chubut.', null, 'Investigadores de Chubut', 'Sin revisar', null, null, false, 'publicado', null),
  ('chicho-ar', 'Chicho.ar', 'entre-rios', 'Crespo y Paraná', false, 'Vecinos', 'Mascotas', 'Plataforma para encontrar mascotas perdidas con un mapa donde se marca dónde fueron vistas.', 'https://chicho.ar', 'Sebastián Merlo', 'Sin revisar', null, null, false, 'publicado', null),
  ('acasedona', 'AcáSeDona', 'entre-rios', 'Entre Ríos', false, 'Vecinos', 'Emergencias', 'Mapa colaborativo de centros que recibían donaciones para los inundados (2015).', null, 'Desarrolladores y diseñadores voluntarios', 'Sin revisar', null, null, false, 'publicado', null),
  ('mapa-de-entrerrianos-desaparecidos', 'Mapa de entrerrianos desaparecidos', 'entre-rios', 'Entre Ríos', false, 'Universidad', 'Memoria', 'Ubica a cada persona detenida desaparecida por su lugar de nacimiento, junto a 14 organizaciones de derechos humanos.', null, 'Estudiantes', 'Sin revisar', null, null, false, 'publicado', null),
  ('reporty', 'Reporty', 'misiones', 'Posadas', false, 'Emprendimiento', 'Reclamos', 'App con mapa interactivo para reportar baches y fallas de alumbrado, y una sección de mascotas perdidas.', null, 'God Studio', 'Sin revisar', null, null, false, 'publicado', null),
  ('puenty', 'Puenty', 'misiones', 'Posadas e Iguazú', false, 'Emprendimiento', 'Frontera', 'Tiempo de espera en los puentes a Encarnación y Foz, con reportes colaborativos en tiempo real.', null, 'Desarrollo local', 'Sin revisar', null, null, false, 'publicado', null),
  ('portal-de-zonas-inundadas', 'Portal de zonas inundadas', 'mendoza', 'Mendoza', false, 'Gobierno', 'Inundaciones', 'Mapeo social para que cualquier vecino marque zonas de riesgo de inundación en su barrio.', null, 'Gobierno de Mendoza', 'Sin revisar', null, null, false, 'publicado', null),
  ('cortes-de-calle', 'Cortes de calle', 'san-juan', 'San Juan', false, 'Gobierno', 'Tránsito', 'Mapa en tiempo real de los cortes de calle por obras.', 'https://cortesdecalles.sanjuan.gob.ar', 'Gobierno de San Juan', 'Sin revisar', null, null, false, 'publicado', null),
  ('mi-barrio-puntano', 'Mi barrio puntano', 'san-luis', 'San Luis', false, 'Espacio político', 'Reclamos', 'Mapa web para denunciar problemas de la ciudad con fotos o texto.', null, 'Lila Novillo (PJ)', 'Sin revisar', null, null, false, 'publicado', null),
  ('el-vecino-avisa', 'El vecino avisa', 'jujuy', 'Jujuy', false, 'Gobierno', 'Seguridad', 'Portal web para hacer denuncias sin ir a una comisaría.', null, 'Centro de Monitoreo y 911', 'Sin revisar', null, null, false, 'publicado', null),
  ('juntas-nos-cuidamos', 'Juntas Nos Cuidamos', 'chaco', 'Resistencia y Corrientes', false, 'Espacio político', 'Género', 'App con comercios adheridos que dan refugio momentáneo ante el acoso callejero. La desarrollaron estudiantes de la UNNE.', null, 'Equipo de la concejala Katia Blanc', 'Sin revisar', null, null, false, 'publicado', null),
  ('presupuesto-participativo-raiz', 'Presupuesto Participativo Raíz', 'cordoba', 'Córdoba', false, 'Universidad', 'Participación', 'Plataforma de presupuesto participativo del Programa Raíz de la Secretaría de Extensión de la UNC.', 'https://presupuestoparticipativo.unc.edu.ar', 'UNC', 'Activo', null, null, false, 'publicado', null),
  ('boti', 'Boti', 'caba', 'CABA', false, 'Gobierno', 'Trámites', 'El chatbot de la Ciudad de Buenos Aires.', 'https://buenosaires.gob.ar/innovacionytransformaciondigital/boti', 'Gobierno de la Ciudad', 'Activo', null, null, false, 'publicado', null),
  ('datos-concepcion', 'Datos Concepción', 'entre-rios', 'Concepción del Uruguay', false, 'ONG', 'Datos abiertos', 'Organización de datos abiertos y transparencia de Concepción del Uruguay.', 'https://datosconcepcion.com.ar', 'Datos Concepción', 'Archivado', null, null, false, 'publicado', null),
  ('desconfio', 'Desconfío', 'entre-rios', 'Concepción del Uruguay', false, 'ONG', 'Desinformación', 'Iniciativa del equipo de Datos Concepción.', 'https://desconfio.org', 'Datos Concepción', 'Activo', null, null, false, 'publicado', null),
  ('the-things-network-santa-rosa', 'The Things Network Santa Rosa', 'la-pampa', 'Santa Rosa', false, 'Vecinos', 'Conectividad', 'Comunidad que arma una red de Internet de las Cosas para toda la ciudad, sumando antenas de vecinos y empresas.', 'https://thethingsnetwork.org/community/santa-rosa', 'Comunidad TTN Santa Rosa', 'Sin revisar', null, null, false, 'publicado', null),
  ('ide-santa-rosa', 'IDE Santa Rosa', 'la-pampa', 'Santa Rosa', false, 'Gobierno', 'Datos abiertos', 'Geoportal con la información geográfica del municipio, hecho con software libre (GeoNode).', null, 'Municipalidad de Santa Rosa', 'Sin revisar', null, null, true, 'publicado', null),
  ('waia', 'Waia', 'tierra-del-fuego', 'Ushuaia', false, 'Universidad', 'Patrimonio', 'App para recorrer la historia y la cultura de Ushuaia.', null, 'UNTDF, Municipalidad de Ushuaia y Fundación Ushuaia XXI', 'Sin revisar', null, null, false, 'publicado', null),
  ('rga-ciudadana', 'RGA Ciudadana', 'tierra-del-fuego', 'Río Grande', false, 'Gobierno', 'Trámites', 'App municipal de servicios para los vecinos de Río Grande.', null, 'Municipio de Río Grande', 'Sin revisar', null, null, false, 'publicado', null),
  ('hayuncontrol', '@hayuncontrol', 'formosa', 'Formosa', false, 'Vecinos', 'Seguridad', 'Cuenta que armó un mapa digital de los controles policiales durante las restricciones nocturnas.', null, 'Cuenta anónima', 'Sin revisar', null, null, false, 'publicado', null),
  ('serviciosgo', 'ServicioSGO', 'santiago-del-estero', 'Santiago del Estero', false, 'Gobierno', 'Trabajo', 'Plataforma para conectar a quienes ofrecen oficios y servicios con quienes los necesitan.', null, 'Gobierno de Santiago del Estero', 'Sin revisar', null, null, false, 'publicado', null),
  ('app-de-arbolado', 'App de Arbolado', 'corrientes', 'Corrientes', false, 'Gobierno', 'Ambiente', 'App municipal para la gestión del arbolado urbano.', null, 'Municipalidad de Corrientes', 'Sin revisar', null, null, false, 'publicado', null),
  ('mi-corrientes', 'Mi Corrientes', 'corrientes', 'Corrientes', false, 'Gobierno', 'Trámites', 'App provincial para acceder a trámites del Estado.', null, 'Gobierno de Corrientes', 'Sin revisar', null, null, false, 'publicado', null),
  ('ciudad-abierta', 'Ciudad Abierta', 'caba', 'CABA', false, 'Vecinos', 'Transparencia', 'Reúne datos públicos de la Ciudad, un asistente con IA llamado Gardelito y un mapa para reclamos que muestra qué funcionario es responsable.', null, 'Jesús Rodríguez y Marcelo Insúa', 'Activo', null, null, true, 'publicado', null),
  ('mapa-abierto-de-la-villa-31', 'Mapa Abierto de la Villa 31', 'caba', 'Barrio Padre Mugica', false, 'Vecinos', 'Barrios populares', 'Primer mapa del barrio hecho por adolescentes que viven ahí, para que aparezca lo que los planos oficiales ignoran (2015).', null, 'Adolescentes del barrio y Turba de Urbanismo Barrial', 'Sin revisar', null, null, false, 'publicado', null),
  ('habitapp', 'Habitapp', 'caba', 'CABA', false, 'ONG', 'Vivienda', 'App con el parcelamiento de la Ciudad para relevar viviendas ociosas.', null, 'Organizaciones sociales', 'Sin revisar', null, null, false, 'publicado', null),
  ('eter', 'ETER', 'caba', 'CABA', false, 'Vecinos', 'Ambiente', 'Monitor de calidad del aire construido en comunidad, con código y datos abiertos, pensado para enseñar en escuelas.', null, 'R’lyeh Hacklab', 'Sin revisar', null, null, true, 'publicado', null),
  ('ba-colaborativa', 'BA Colaborativa', 'caba', 'CABA', false, 'Gobierno', 'Reclamos', 'App de reclamos y propuestas: podés ver en un mapa las solicitudes de otros vecinos y reforzarlas para subir su prioridad.', 'https://buenosaires.gob.ar/ba-147', 'Gobierno de la Ciudad', 'Activo', null, null, false, 'publicado', null),
  ('mapa-colaborativo-ba', 'Mapa Colaborativo BA', 'caba', 'CABA', false, 'Gobierno', 'Inclusión', 'Más de 1.300 recursos accesibles para personas con discapacidad, filtrables por tipo de discapacidad, barrio o comuna.', null, 'BA Discapacidad', 'Sin revisar', null, null, false, 'publicado', null),
  ('buenos-aires-data', 'Buenos Aires Data', 'caba', 'CABA', false, 'Gobierno', 'Datos abiertos', 'Portal de datos abiertos de la Ciudad, con más de 400 datasets y API pública.', 'https://buenosaires.gob.ar/datosabiertos', 'Gobierno de la Ciudad', 'Activo', null, null, true, 'publicado', null),
  ('yo-voto-informado', 'Yo Voto Informado', 'caba', 'Alcance nacional', true, 'ONG', 'Elecciones', 'App para ver cuánto se parecen tus ideas a las de cada candidato.', null, 'Fundación Conocimiento Abierto', 'Sin revisar', null, null, false, 'publicado', null),
  ('chequeo-colectivo', 'Chequeo Colectivo', 'caba', 'Alcance nacional', true, 'ONG', 'Desinformación', 'Plataforma abierta para verificar contenidos entre muchos.', null, 'Chequeado', 'Sin revisar', null, null, false, 'publicado', null),
  ('tuits-borrados', 'Tuits borrados', 'caba', 'Alcance nacional', true, 'ONG', 'Transparencia', 'Versión argentina de Politwoops: guarda los tuits que borran los políticos.', null, 'Chequeado', 'Sin revisar', null, null, false, 'publicado', null),
  ('congreso-interactivo', 'Congreso Interactivo', 'caba', 'Alcance nacional', true, 'ONG', 'Legislativo', 'Iniciativa de participación ciudadana sobre el trabajo legislativo.', null, 'Congreso Interactivo', 'Sin revisar', null, null, false, 'publicado', null),
  ('poblaciones', 'Poblaciones', 'caba', 'Alcance nacional', true, 'Universidad', 'Datos abiertos', 'Plataforma abierta para construir mapas con datos públicos de la Argentina.', null, 'ODSA (UCA) y CONICET', 'Sin revisar', null, null, false, 'publicado', null);

-- Proyectos de alcance nacional que en el prototipo son solo chips: falta tipo, descripción y link.
insert into projects (slug, name, province_id, place, is_national, tema, review) values
  ('argentinat', 'ArgentiNat', null, 'Alcance nacional', true, 'Biodiversidad', 'publicado'),
  ('ebird-argentina', 'eBird Argentina', null, 'Alcance nacional', true, 'Aves', 'publicado'),
  ('geovin', 'GeoVin', null, 'Alcance nacional', true, 'Vinchucas', 'publicado'),
  ('caza-mosquitos', 'Caza Mosquitos', null, 'Alcance nacional', true, 'Salud', 'publicado'),
  ('cazadores-de-crecidas', 'Cazadores de Crecidas', null, 'Alcance nacional', true, 'Ríos', 'publicado'),
  ('bioleft', 'Bioleft', null, 'Alcance nacional', true, 'Semillas', 'publicado'),
  ('mapa-de-transparencia-del-estado', 'Mapa de Transparencia del Estado', null, 'Alcance nacional', true, 'Transparencia', 'publicado'),
  ('dinero-y-politica', 'Dinero y Política', null, 'Alcance nacional', true, 'Financiamiento político', 'publicado'),
  ('edia', 'EDIA', null, 'Alcance nacional', true, 'Inteligencia artificial', 'publicado');

-- Completa los proyectos nacionales que venían sin tipo, descripción ni link.
update projects set description = 'Portal argentino de iNaturalist: subís una foto de una planta, animal u hongo y la comunidad ayuda a identificarlo. Los registros quedan como datos abiertos de biodiversidad.', tipo = 'Ciencia ciudadana', url = 'https://www.argentinat.org', maker = 'Fundación Vida Silvestre Argentina' where slug = 'argentinat';
update projects set description = 'Cargás las aves que ves, desde la web o la app, y se suman a la base abierta más completa sobre dónde y cuándo aparece cada especie en el país.', tipo = 'Ciencia ciudadana', url = 'https://ebird.org/argentina', maker = 'Aves Argentinas y Laboratorio de Ornitología de Cornell' where slug = 'ebird-argentina';
update projects set description = 'App para reportar vinchucas con fotos y ubicación. Ayuda a mapear dónde está cada especie y orienta a quien la encuentra sobre qué hacer.', tipo = 'Ciencia ciudadana', url = 'https://geovin.com.ar', maker = 'CEPAVE (CONICET-UNLP)' where slug = 'geovin';
update projects set description = 'App para fotografiar y reportar mosquitos, como el Aedes aegypti, y armar entre todos el mapa de su distribución en el país.', tipo = 'Ciencia ciudadana', url = 'https://cazamosquitos.com.ar', maker = 'ILPLA (CONICET-UNLP)' where slug = 'caza-mosquitos';
update projects set description = 'Proyecto de ciencia ciudadana en el que vecinos registran las crecidas de ríos y arroyos para entender mejor las inundaciones.', tipo = 'Ciencia ciudadana' where slug = 'cazadores-de-crecidas';
update projects set description = 'Plataforma de semillas abiertas: productores, campesinos y científicos mejoran e intercambian variedades con licencias libres, sin patentes.', tipo = 'ONG', url = 'https://www.bioleft.org', maker = 'Fundación CENIT y comunidad Bioleft' where slug = 'bioleft';
update projects set description = 'Iniciativa académica y de tecnología cívica que monitorea con algoritmos la información pública de los tres poderes del Estado.', tipo = 'Universidad', url = 'https://mapatransparencia-production.up.railway.app' where slug = 'mapa-de-transparencia-del-estado';
update projects set description = 'Proyecto sobre el financiamiento de la política en la Argentina: quién aporta a los partidos y a las campañas.' where slug = 'dinero-y-politica';
update projects set description = 'Herramientas para que personas sin formación técnica exploren sesgos y estereotipos en modelos de lenguaje en español.', tipo = 'Universidad', url = 'https://huggingface.co/spaces/vialibre/edia', maker = 'Fundación Vía Libre y FAMAF (UNC)' where slug = 'edia';

-- Primeros problemas, tomados de reclamos publicados en la prensa local (2026).
insert into problems (title, description, province_id, city, tema, review, published_at)
select * from (values
  ('Saber cuándo pasa el colectivo en Plottier',
   'Las frecuencias no se cumplen y no hay una app confiable para consultar horarios y recorridos. Los usuarios piden una herramienta con información actualizada.',
   'neuquen', 'Plottier', 'Transporte', 'publicado'::review_state, now()),
  ('Horarios reales del colectivo entre El Rodeo y la Capital',
   'Los horarios son irregulares y hay pocas frecuencias. Quienes viajan por trabajo o por salud no pueden organizarse.',
   'catamarca', 'El Rodeo', 'Transporte', 'publicado'::review_state, now() - interval '1 hour'),
  ('Qué colectivos funcionan el fin de semana en Calingasta',
   'Los fines de semana no hay servicio y hay quienes caminan kilómetros para llegar al trabajo. Falta información clara sobre qué opciones existen.',
   'san-juan', 'Calingasta', 'Transporte', 'publicado'::review_state, now() - interval '2 hours'),
  ('Farmacias de turno que estén abiertas de verdad',
   'Vecinos llegan a la farmacia que figura de turno y la encuentran cerrada. Un listado confirmado y en mapa, con forma de reportar si no atiende.',
   'cordoba', 'San Francisco', 'Salud', 'publicado'::review_state, now() - interval '3 hours'),
  ('Horarios del interurbano a Los Nogales y Timbó Viejo',
   'Redujeron horarios del interurbano y los vecinos se enteran en la parada. Que los cambios se publiquen y se puedan consultar desde el celular.',
   'tucuman', 'Los Nogales', 'Transporte', 'publicado'::review_state, now() - interval '4 hours'),
  ('A quién reclamar por el colectivo en Oberá',
   'No hay oficina ni un canal claro para reclamar a la empresa, y los horarios no se coordinan con el sistema metropolitano. Un lugar para reportar y seguir los reclamos.',
   'misiones', 'Oberá', 'Transporte', 'publicado'::review_state, now() - interval '5 hours')
) as v(title, description, province_id, city, tema, review, published_at)
where not exists (select 1 from problems) and exists (select 1 from provinces);

-- Validación de los proyectos "Sin revisar" (30 nov 2026).
-- Solo se marca estado/fecha donde hubo evidencia pública reciente; el resto queda Sin revisar.
-- Fernando Pais, recopilación desde 2013; citado en 2024
update projects set status = 'Activo', reviewed_on = '2026-11-30', url = 'https://www.santafemibarrio.com.ar' where slug = 'santa-fe-mi-barrio';
-- balance presentado 2025; sin URL pública encontrada
update projects set status = 'Activo', reviewed_on = '2026-11-30', maker = 'Concejales Jorgelina Mudallel y Jorge Fernández' where slug = 'mapa-de-reclamos-ciudadanos';
-- mapa de 110 microbasurales, campaña sin actividad reciente
update projects set status = 'Archivado', reviewed_on = '2026-11-30', maker = 'RedCicladores (espacio Igualdad)' where slug = 'mapa-de-microbasurales';
-- lanzado abr 2024; ICV-50 Ciudades 2025
update projects set status = 'Activo', reviewed_on = '2026-11-30', url = 'https://www.fhuc.unl.edu.ar/geoportal/' where slug = 'geoportal-socio-territorial';
-- web dentro de concejosantafe.gov.ar; relanzado mar 2026, 250 oferentes
update projects set status = 'Activo', reviewed_on = '2026-11-30', maker = 'Concejo Municipal de Santa Fe' where slug = 'yo-resuelvo';
-- licitación 2025; app en desarrollo
update projects set status = 'Prototipo', reviewed_on = '2026-11-30' where slug = 'la-muni-en-tu-celu';
-- Programa Ciencia Ciudadana en la Escuela: tubos pasivos en 57 escuelas
update projects set status = 'Pausado', reviewed_on = '2026-11-30', maker = 'PNUD y Ministerio de Educación de la Ciudad' where slug = 'calidad-del-aire-en-escuelas-portenas';
-- nació 2017, relanzada 2021; sin actividad reciente
update projects set status = 'Pausado', reviewed_on = '2026-11-30', maker = 'Instituto Federal de Gobierno (UCC)' where slug = 'reporta-ciudad';
-- desde 2021, ahora 'Vecino Digital (ex App Ciudadana)'; denuncias de mal estacionamiento 2025
update projects set status = 'Activo', reviewed_on = '2026-11-30' where slug = 'app-ciudadana';
-- indicadores 2019, libro 2021
update projects set status = 'Pausado', reviewed_on = '2026-11-30', maker = 'Red Mar del Plata Entre Todos y UNMdP' where slug = 'playas-sostenibles';
-- plataforma ¿Qué Pasa, Riachuelo?; proyecto UE Horizon 2020 terminado
update projects set status = 'Archivado', reviewed_on = '2026-11-30', maker = 'CENIT (UNSAM) y FARN' where slug = 'coact';
-- +2.600 registros; nota jun 2026
update projects set status = 'Activo', reviewed_on = '2026-11-30', maker = 'INECOA (CONICET-UNJu)' where slug = 'tucanes-en-mi-jujuy';
-- consolidado 2025; postulado premio OIDP 2026
update projects set status = 'Activo', reviewed_on = '2026-11-30', maker = 'Municipalidad de la Ciudad de Mendoza' where slug = 'geoportal-ciudadano';
-- unidos-construimos: SIN EVIDENCIA en la web; dejar Sin revisar
-- nació de posteo viral; suma podas y presión de agua
update projects set status = 'Activo', reviewed_on = '2026-11-30', maker = 'Ciudad Futura (Caren Tepp)' where slug = 'mapa-de-calles-rotas-de-rosario';
-- Google My Maps, ago 2023; sin novedades
update projects set status = 'Pausado', reviewed_on = '2026-11-30', maker = 'Vecinos de zona sur (''Alerta vecinos zona sur'')' where slug = 'mapa-vecinal-del-delito';
-- lanzado 16 nov 2026
update projects set status = 'Activo', reviewed_on = '2026-11-30', maker = 'ISHIR (CONICET-UNR) y Programa Malvinas y Atlántico Sur (FHyA-UNR)' where slug = 'mapa-de-homenajes-a-malvinas';
-- piloto previsto en Tafí Viejo, 2023
update projects set status = 'Prototipo', reviewed_on = '2026-11-30', maker = 'Equipo emprendedor UTN-FRT (Patricio Mitrovich)' where slug = 'separapp';
-- lanzada mar 2025, Android
update projects set status = 'Activo', reviewed_on = '2026-11-30', maker = 'Municipalidad de San Miguel de Tucumán y Banco Macro' where slug = 'ciudad-smt';
-- reemplazada por la app 'Muni Salta' (2024)
update projects set status = 'Archivado', reviewed_on = '2026-11-30' where slug = 'salta-activa';
-- tucalerta: sitio responde (reportes de inundaciones y cortes de luz); sin autor ni fecha visibles; dejar Sin revisar
-- lanzada jul 2026; app + línea 147
update projects set status = 'Activo', reviewed_on = '2026-11-30' where slug = 'cerca';
-- vla-real: SIN EVIDENCIA en la web
-- Mapa Interactivo Técnico de Espacios Naturales y Verdes, presentado jul 2023
update projects set status = 'Activo', reviewed_on = '2026-11-30', maker = 'COPADE (Gobierno del Neuquén)' where slug = 'maiten';
-- programa vigente en rionegro.gov.ar
update projects set status = 'Activo', reviewed_on = '2026-11-30' where slug = 'mapa-tecnologico-rionegrino';
-- nació 2020 (Puerto Madryn), actualizado 2024
update projects set status = 'Activo', reviewed_on = '2026-11-30', url = 'https://www.mapadelasolidaridad.cenpat-conicet.gob.ar', maker = 'CCT CONICET-CENPAT' where slug = 'mapa-de-la-solidaridad';
-- mapa de donaciones por las inundaciones de 2015, hecho en 22 h
update projects set status = 'Archivado', reviewed_on = '2026-11-30' where slug = 'acasedona';
-- web + app Android de mascotas perdidas; dice +150 mascotas devueltas y +50 localidades
update projects set status = 'Activo', reviewed_on = '2026-11-30' where slug = 'chicho-ar';
-- 302 biografías por lugar de nacimiento
update projects set status = 'Activo', reviewed_on = '2026-11-30', maker = 'Estudiantes de Trabajo Social (FTS-UNER)' where slug = 'mapa-de-entrerrianos-desaparecidos';
-- tesis UCP; IA para moderar, puntos y mascotas perdidas; nov 2026
update projects set status = 'Activo', reviewed_on = '2026-11-30', maker = 'God Studio (Octavio Duarte, Facundo Díaz Méndez, Gastón Reyna)' where slug = 'reporty';
-- +125 mil visitas el primer mes; sumó Iguazú–Foz (oct 2026)
update projects set status = 'Activo', reviewed_on = '2026-11-30' where slug = 'puenty';
-- mi-barrio-puntano: SIN EVIDENCIA en la web
-- buzones 2018 + web 2019; sin novedades recientes
update projects set status = 'Pausado', reviewed_on = '2026-11-30', maker = 'Ministerio de Seguridad de Jujuy' where slug = 'el-vecino-avisa';
-- juntas-nos-cuidamos: existe (app de la concejala Katia Blanc, Resistencia) pero sin fecha ni estado actual
-- creada por ordenanza nov 2021
update projects set status = 'Activo', reviewed_on = '2026-11-30', maker = 'Municipalidad de Santa Rosa (Dirección de Innovación)' where slug = 'ide-santa-rosa';
-- app de realidad aumentada, lanzada nov 2019; sigue en la web de Turismo Ushuaia
update projects set status = 'Activo', reviewed_on = '2026-11-30', url = 'https://waia.untdf.edu.ar' where slug = 'waia';
-- existe en App Store (© 2020); sin datos de actividad reciente
update projects set maker = 'Municipalidad de Río Grande' where slug = 'rga-ciudadana';
-- cuenta de X de la pandemia (2020) que mapeaba controles policiales
update projects set status = 'Archivado', reviewed_on = '2026-11-30' where slug = 'hayuncontrol';
-- lanzada jun 2026 por el gobernador Elías Suárez
update projects set status = 'Activo', reviewed_on = '2026-11-30', maker = 'Gobierno de Santiago del Estero (CIIDSE)' where slug = 'serviciosgo';
-- en el informe de gestión 2024; meta de 5.000 árboles superada
update projects set status = 'Activo', reviewed_on = '2026-11-30' where slug = 'app-de-arbolado';
-- mi-corrientes: anunciada ~2021-22; sin datos de uso actual
-- mapa impreso presentado en 2015
update projects set status = 'Pausado', reviewed_on = '2026-11-30', maker = 'Adolescentes del barrio y TURBA (Talleres de Urbanismo Barrial)' where slug = 'mapa-abierto-de-la-villa-31';
-- app de 2020 para denunciar viviendas ociosas y desalojos
update projects set status = 'Pausado', reviewed_on = '2026-11-30', maker = 'Observatorio del Derecho a la Ciudad, MP La Dignidad y Destapiadas.org' where slug = 'habitapp';
-- eter: R'lyeh Hacklab existe, pero no aparece ETER en la web
-- +1.300 recursos; relanzado ene 2026
update projects set status = 'Activo', reviewed_on = '2026-11-30', url = 'https://buenosaires.gob.ar/vicejefatura/ba-discapacidad/mapa-colaborativo-ba', maker = 'Subsecretaría de Discapacidad de la Ciudad (BA Discapacidad)' where slug = 'mapa-colaborativo-ba';
-- se arma por elección; última edición documentada 2021
update projects set status = 'Pausado', reviewed_on = '2026-11-30', url = 'https://www.yovotoinformado.org' where slug = 'yo-voto-informado';
-- desde 2013; últimas entradas visibles de la pandemia
update projects set status = 'Pausado', reviewed_on = '2026-11-30', url = 'https://chequeado.com/colectivo' where slug = 'chequeo-colectivo';
-- tuits-borrados: lanzado por Chequeado sobre Politwoops; sin evidencia de que siga andando tras los cambios de la API de X
-- congreso-interactivo: SIN EVIDENCIA; sí existen comovoto.dev.ar (Rodrigo Quiroga) y Data CP (UBA)
-- +50 mil visitas mensuales; convenio CONICET-UCA desde 2019
update projects set status = 'Activo', reviewed_on = '2026-11-30', url = 'https://poblaciones.org' where slug = 'poblaciones';
-- cazadores-de-crecidas: citado por PNUD (2022) pero sin responsable ni sitio
-- dinero-y-politica: SIN EVIDENCIA de un proyecto con ese nombre
-- mapa-de-transparencia-del-estado: la URL de Railway no respondió al chequeo
-- geovin: app de CEPAVE confirmada, pero sin novedades recientes
-- v2 documentada en 2023; datos abiertos en la web del ILPLA
update projects set status = 'Activo', reviewed_on = '2026-11-30' where slug = 'caza-mosquitos';
-- campaña de mejoramiento participativo de tomate 2024-25
update projects set status = 'Activo', reviewed_on = '2026-11-30' where slug = 'bioleft';
-- herramienta de sesgos en IA en español; talleres 2023
update projects set status = 'Activo', reviewed_on = '2026-11-30' where slug = 'edia';
-- nodo argentino de iNaturalist
update projects set status = 'Activo', reviewed_on = '2026-11-30' where slug = 'argentinat';
-- portal regional de eBird
update projects set status = 'Activo', reviewed_on = '2026-11-30' where slug = 'ebird-argentina';
-- portal-de-zonas-inundadas: anunciado por el Gobierno de Mendoza; sin fecha ni URL del portal
-- el dominio redirige al listado público
update projects set status = 'Activo', reviewed_on = '2026-11-30', url = 'https://cortesdecalles.sanjuan.gob.ar/cortes/publico.php' where slug = 'cortes-de-calle';
-- 0 gateways online; últimas publicaciones 2019-2020
update projects set status = 'Pausado', reviewed_on = '2026-11-30' where slug = 'the-things-network-santa-rosa';
