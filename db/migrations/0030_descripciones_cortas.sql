-- Descripciones cortas (menos de 60 caracteres) reescritas el 8/12/2026 con lo que hace cada proyecto.
-- Cada una se aplica solo si la descripción sigue como estaba, por si alguien la editó desde el panel.
-- Quedan igual: mi-corrientes (no se encontró la app publicada) y calidad-del-aire-en-escuelas-portenas
-- (las fuentes oficiales no se pudieron abrir para confirmar los detalles).

-- Página oficial del GCBA (Innovación y Transformación Digital), consultada el 8/12/2026: turnos, poda, retiro de escombros, denuncias de autos mal estacionados con foto e info de subtes.
update projects set description = 'Chatbot de WhatsApp de la Ciudad: sacá turnos, pedí poda o retiro de escombros, denunciá autos mal estacionados con una foto y consultá el subte.',
  description_en = 'The City''s WhatsApp chatbot: book appointments, request tree pruning or rubble removal, report badly parked cars with a photo and check the subway.'
where slug = 'boti' and description = 'El chatbot de la Ciudad de Buenos Aires.';

-- Sitio del proyecto (logos INECOA-CONICET), artículo en El Hornero (Ruggera et al., 2022) y Todo Jujuy (8/9/2026): se reporta con foto y ubicación; hoy buscan nidos.
update projects set description = 'Ciencia ciudadana del INECOA (CONICET-UNJu): mandá foto y ubicación de un tucán grande o de su nido para estudiar cómo usa la ciudad.',
  description_en = 'Citizen science by INECOA (CONICET-UNJu): send a photo and the location of a toco toucan or its nest to study how it uses the city.'
where slug = 'tucanes-en-mi-jujuy' and description = 'Registro ciudadano de tucanes en la provincia.';

-- El propio visor, 8/12/2026: espacios verdes, azules y áreas protegidas; m² por habitante, arbolado, permeabilidad y radios de cobertura a pie; lo desarrolló la Dirección General de Información Territorial del COPADE.
update projects set description = 'Mapa de espacios verdes, azules y áreas protegidas por localidad: m² por habitante, arbolado, permeabilidad y cobertura a pie. Lo hace el COPADE.',
  description_en = 'Map of green and blue spaces and protected areas by town: m² per resident, tree cover, permeability and walking coverage. Made by COPADE.'
where slug = 'maiten' and description = 'Plataforma de espacios verdes de la provincia.';

-- El propio mapa, 8/12/2026: cortes activos por obras, servicios públicos y eventos, con tramo, total/parcial, fechas y responsable. No son solo por obras, como decía antes.
update projects set description = 'Mapa de los cortes de calle activos por obras, servicios o eventos: tramo, si es total o parcial, hasta cuándo y quién es responsable.',
  description_en = 'Map of active street closures for roadworks, utilities or events: which stretch, full or partial, until when and who is responsible.'
where slug = 'cortes-de-calle' and description = 'Mapa en tiempo real de los cortes de calle por obras.';

-- Ficha de App Store, 8/12/2026: se apunta al código de los tótems de la costa del centro; proyecto de la UNTDF. La última versión es de agosto de 2021.
update projects set description = 'Apuntás el celular al código de los tótems de la costanera y recorrés en realidad aumentada la historia de Ushuaia. La desarrolló la UNTDF.',
  description_en = 'Point your phone at the code on the waterfront totems and walk through Ushuaia''s history in augmented reality. Developed by UNTDF.'
where slug = 'waia' and description = 'App para recorrer la historia y la cultura de Ushuaia.';

-- Ficha de App Store del Municipio de Río Grande, 8/12/2026: solicitudes con seguimiento y valoración, ubicación de servicios y beneficios (versiones de 2024-2025).
update projects set description = 'Hacé solicitudes al municipio de Río Grande, seguí su avance y calificá la respuesta. También muestra dónde hay servicios y tiene beneficios.',
  description_en = 'Send requests to the Río Grande city government, track them and rate the outcome. It also maps public services and offers resident benefits.'
where slug = 'rga-ciudadana' and description = 'App municipal de servicios para los vecinos de Río Grande.';

-- chequeado.com/colectivo, 8/12/2026: "fue una iniciativa" (ya está Archivado); cualquiera sugería una frase o contenido y el equipo lo investigaba con datos oficiales y especialistas.
update projects set description = 'Plataforma de Chequeado donde cualquiera sugería una frase o contenido sospechoso y el equipo lo verificaba con datos oficiales y especialistas.',
  description_en = 'Chequeado platform where anyone could suggest a suspicious claim or post, and the team fact-checked it with official data and experts.'
where slug = 'chequeo-colectivo' and description = 'Plataforma abierta para verificar contenidos entre muchos.';

-- Nota de la Municipalidad de Corrientes del 24/10/2023: la diseñó el personal municipal; registra ubicación, especie y estado sanitario; la usan las cuadrillas y alumnos de Silvicultura (Agrarias, UNNE). Es de uso municipal: no hay link público.
update projects set description = 'App que diseñó la Municipalidad para censar el arbolado: ubicación, especie y estado sanitario de cada árbol. La usan cuadrillas y alumnos de la UNNE.',
  description_en = 'App designed by the city government to survey street trees: location, species and health of each one. Used by city crews and UNNE students.'
where slug = 'app-de-arbolado' and description = 'App municipal para la gestión del arbolado urbano.';

-- Somos Jujuy (21/9/2020) y Zero Jujuy (8/10/2019): web del Ministerio de Seguridad para denuncias anónimas. Ya está Archivado: el subdominio hoy no lo sirve el Ministerio, por eso va en pasado y sin link.
update projects set description = 'Web del Ministerio de Seguridad donde se podía denunciar en forma anónima venta de drogas, venta de alcohol a menores o fuera de horario y afters.',
  description_en = 'Security Ministry website where people could anonymously report drug dealing, alcohol sales to minors or after hours, and illegal parties.'
where slug = 'el-vecino-avisa' and description = 'Portal web para hacer denuncias sin ir a una comisaría.';

-- Aire de Santa Fe, 9/8/2020: Redcicladores lanzó el mapa de microbasurales de la ciudad de Santa Fe; los vecinos denunciaban y la red los georreferenciaba. Ya está Archivado; no hay link al mapa.
update projects set description = 'Mapa colaborativo de RedCicladores: vecinos de la ciudad de Santa Fe denunciaban microbasurales y la red los ubicaba en el mapa.',
  description_en = 'RedCicladores'' collaborative map: residents of Santa Fe city reported illegal dumps and the network placed them on the map.'
where slug = 'mapa-de-microbasurales' and description = 'Mapa interactivo de los microbasurales de la ciudad.';
