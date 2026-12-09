-- Cobertura, segunda tanda (8/12/2026): las cinco provincias que no sumaron nada en la 0032
-- (Formosa, La Rioja, Santiago del Estero, La Pampa y Río Negro) y dos dudosos que se resolvieron
-- (el mapa del RENABAP y Derecho al Dato). Quedaron afuera Red Bus La Rioja (es la app del boleto),
-- Datos Abiertos Formosa (sin datos descargables), Comunidad 4.0 (un sitio demostrativo) y Alerta Vial.
-- Cada fila lleva su evidencia; todos los links se abrieron ese día. Las empresas que hacen las apps
-- de colectivos (Wara, Alltrack) figuran en "Hecho por", pero no como organización: son proveedores.
-- No carga nada que ya exista con el mismo slug o link.

insert into projects (slug, name, province_id, place, is_national, tipo, tema, status, url,
                      open_data, maker, description, description_en, reviewed_on, review)
select v.slug, v.name, v.province_id, v.place, v.is_national, v.tipo::project_type, v.tema,
       v.status::project_status, v.url, v.open_data, v.maker, v.description, v.description_en,
       date '2026-12-08', 'publicado'
  from (values
  -- BIOMCI: https://biomci.ar ; https://rid.unrn.edu.ar/handle/20.500.12049/11143
  ('biomci', 'BIOMCI', 'rio-negro', 'General Roca', false, 'Ciencia ciudadana', 'Ambiente', 'Activo', 'https://biomci.ar', false, 'IIPG (CONICET-UNRN) y las sedes Alto Valle y Valle Medio de la UNRN',
   'App y mapa de ciencia ciudadana para medir la calidad del agua de ríos y arroyos con macroinvertebrados, para escuelas y vecinos.',
   'Citizen science app and map to measure the water quality of rivers and streams using macroinvertebrates, for schools and residents.'),
  -- TUC Cipolletti: Google Play: publicada el 8/4/2026, más de 10.000 descargas
  ('tuc-cipolletti', 'TUC Cipolletti', 'rio-negro', 'Cipolletti', false, 'Emprendimiento', 'Transporte', 'Activo', 'https://play.google.com/store/apps/details?id=com.visionblo.apps.onewaraway.cipolletti', false, 'Wara',
   'Muestra líneas, paradas, frecuencias y dónde está cada colectivo urbano de Cipolletti en tiempo real, para planificar el viaje.',
   'Shows lines, stops, frequencies and where each Cipolletti city bus is in real time, to plan your trip.'),
  -- Soy Río Negro: https://soy.rionegro.gov.ar (lanzada el 31/8/2026)
  ('soy-rio-negro', 'Soy Río Negro', 'rio-negro', 'Provincia de Río Negro', false, 'Gobierno', 'Trámites', 'Activo', 'https://soy.rionegro.gov.ar', false, 'Gobierno de Río Negro (Ministerio de Modernización)',
   'App para iniciar y seguir trámites provinciales de Río Negro, recibir avisos y guardar constancias con la identidad digital.',
   'App to start and track Río Negro provincial procedures, get notifications and keep receipts with a digital ID.'),
  -- Santiago en Datos: https://santiagoendatos.com (boletín del 4/12/2026)
  ('santiago-en-datos', 'Santiago en Datos', 'santiago-del-estero', 'Santiago del Estero', false, 'Vecinos', 'Transparencia', 'Activo', 'https://santiagoendatos.com', false, 'Alejandro Parnás',
   'Resume a diario el Boletín Oficial y publica informes sobre gasto, coparticipación y compras del gobierno de Santiago del Estero.',
   'Summarizes the Official Gazette every day and publishes reports on spending, tax transfers and procurement by the Santiago del Estero government.'),
  -- Santiago Bus: https://www.santiagociudad.gov.ar/noticias/presentacion-de-la-aplicacion-santiago-bus
  ('santiago-bus', 'Santiago Bus', 'santiago-del-estero', 'Santiago del Estero', false, 'Gobierno', 'Transporte', 'Activo', 'https://santiagobus.com.ar', false, 'Municipalidad de Santiago del Estero, con estudiantes de la UNSE',
   'App con los recorridos, los puntos de recarga y cuánto falta para que llegue el colectivo a cada parada de Santiago del Estero.',
   'App with routes, top-up points and how long until the bus reaches each stop in Santiago del Estero.'),
  -- Emtu Lugar: Google Play: actualizada el 2/11/2026 ; https://www.santarosa.gob.ar/transporte/
  ('emtu-lugar', 'Emtu Lugar', 'la-pampa', 'Santa Rosa', false, 'Gobierno', 'Transporte', 'Activo', 'https://play.google.com/store/apps/details?id=ar.com.alltrack.santarosacolectivos', false, 'Municipalidad de Santa Rosa (app de Alltrack)',
   'Muestra recorridos, paradas y dónde está cada colectivo urbano de Santa Rosa en tiempo real. Los datos los carga el municipio.',
   'Shows routes, stops and where each Santa Rosa city bus is in real time. The city loads the data.'),
  -- General Pico Urbano: Google Play: actualizada el 28/7/2026
  ('general-pico-urbano', 'General Pico Urbano', 'la-pampa', 'General Pico', false, 'Emprendimiento', 'Transporte', 'Activo', 'https://play.google.com/store/apps/details?id=ar.com.alltrack.transporteurbanocorpico', false, 'CORPICO (app de Alltrack)',
   'App del transporte urbano de General Pico: recorridos, paradas, horarios y dónde está cada colectivo.',
   'General Pico city bus app: routes, stops, timetables and where each bus is.'),
  -- Portal de Transparencia de La Pampa: https://transparencia.lapampa.gob.ar/descripcion-del-sitio.html (lanzado en noviembre de 2025)
  ('transparencia-la-pampa', 'Portal de Transparencia de La Pampa', 'la-pampa', 'Provincia de La Pampa', false, 'Gobierno', 'Transparencia', 'Activo', 'https://transparencia.lapampa.gob.ar', false, 'Gobierno de La Pampa (Ministerio de Conectividad y Modernización)',
   'Reúne la información pública del Ejecutivo pampeano (autoridades, organismos, boletín) y permite pedir acceso a la información.',
   'Brings together public information from the La Pampa executive (officials, agencies, gazette) and lets you file information requests.'),
  -- Tu Ciudad Digital: Google Play: actualizada el 20/7/2026
  ('tu-ciudad-digital-formosa', 'Tu Ciudad Digital', 'formosa', 'Formosa', false, 'Gobierno', 'Reclamos', 'Activo', 'https://play.google.com/store/apps/details?id=com.munidigital.tuciudaddigitalformosa', false, 'Municipalidad de la Ciudad de Formosa',
   'App municipal para que los vecinos de Formosa hagan reclamos, sigan su estado y paguen tasas.',
   'City app for Formosa residents to file complaints, track them and pay local fees.'),
  -- Mapa del RENABAP: https://www.argentina.gob.ar/obras-publicas/sisu/renabap/mapa (6.467 puntos; página modificada el 15/9/2026)
  ('mapa-del-renabap', 'Mapa del RENABAP', null, 'Alcance nacional', true, 'Gobierno', 'Vivienda y barrios', 'Activo', 'https://www.argentina.gob.ar/obras-publicas/sisu/renabap/mapa', false, 'RENABAP (Secretaría de Integración Socio Urbana)',
   'Mapa de los 6.467 barrios populares del Registro Nacional (RENABAP), con un buscador para consultar cada barrio.',
   'Map of the 6,467 informal settlements in the National Registry (RENABAP), with a search tool for each neighborhood.'),
  -- Derecho al Dato: https://derechoaldato.com.ar/es_AR/help/about/index.html (copia estática; /es_AR/new da 404)
  ('derecho-al-dato', 'Derecho al Dato', null, 'Alcance nacional', true, 'ONG', 'Transparencia', 'Archivado', 'https://derechoaldato.com.ar', false, 'Fundación Transparencia Activa',
   'Plataforma para pedir información pública a 43 organismos nacionales y ver las respuestas. Quedó como archivo: no acepta pedidos nuevos.',
   'Platform to file public information requests with 43 national agencies and see the answers. It is now an archive and takes no new requests.')
  ) as v(slug, name, province_id, place, is_national, tipo, tema, status, url, open_data, maker,
         description, description_en)
 where not exists (
   select 1 from projects p
    where p.slug = v.slug or lower(rtrim(p.url, '/')) = lower(rtrim(v.url, '/')));

-- Gestión Ciudadana Villa Mercedes (0032) entró sin link: ya se encontró en Google Play, publicada por
-- la Municipalidad de Villa Mercedes el 26/11/2025. Solo si sigue sin link.
update projects
   set url = 'https://play.google.com/store/apps/details?id=com.kaizendev.municipalidadvm'
 where slug = 'gestion-ciudadana-villa-mercedes' and url is null;

insert into organizations (slug, name, kind) values
  ('gobierno-de-rio-negro', 'Gobierno de Río Negro', 'Gobierno'),
  ('gobierno-de-la-pampa', 'Gobierno de La Pampa', 'Gobierno'),
  ('municipalidad-de-formosa', 'Municipalidad de Formosa', 'Gobierno'),
  ('municipalidad-de-santiago-del-estero', 'Municipalidad de Santiago del Estero', 'Gobierno'),
  ('universidad-nacional-de-santiago-del-estero', 'Universidad Nacional de Santiago del Estero', 'Universidad'),
  ('fundacion-transparencia-activa', 'Fundación Transparencia Activa', 'ONG')
on conflict (slug) do nothing;

insert into project_organizations (project_id, organization_id)
select p.id, o.id
  from (values
  ('conicet', 'biomci'),
  ('universidad-nacional-de-rio-negro', 'biomci'),
  ('gobierno-de-rio-negro', 'soy-rio-negro'),
  ('municipalidad-de-santiago-del-estero', 'santiago-bus'),
  ('universidad-nacional-de-santiago-del-estero', 'santiago-bus'),
  ('municipalidad-de-santa-rosa', 'emtu-lugar'),
  ('gobierno-de-la-pampa', 'transparencia-la-pampa'),
  ('municipalidad-de-formosa', 'tu-ciudad-digital-formosa'),
  ('gobierno-nacional', 'mapa-del-renabap'),
  ('fundacion-transparencia-activa', 'derecho-al-dato')
  ) as v(org, project)
  join organizations o on o.slug = v.org
  join projects p on p.slug = v.project
on conflict do nothing;
