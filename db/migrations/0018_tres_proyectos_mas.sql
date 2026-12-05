-- Tres proyectos más, revisados el 5/12/2026: el sitio responde y hay actividad reciente.
-- published_at lo completa el trigger al publicar.

insert into projects
  (slug, name, province_id, place, is_national, tipo, tema, description, description_en, url, maker,
   status, reviewed_on, repo_url, open_data, review)
values
  -- "Somos vecinos de Comodoro Rivadavia" (el sitio no da nombres). Salió en julio de 2026;
  -- 505 reportes, los últimos de esta semana, y 450 ya presentados al Municipio.
  ('comodoro-reporta', 'Comodoro Reporta', 'chubut', 'Comodoro Rivadavia', false, 'Vecinos', 'Reclamos',
   'Observatorio ciudadano donde vecinos de Comodoro marcan en un mapa baches, pérdidas de agua y luminarias; cada 15 días presentan los reportes al Municipio.',
   'Citizen observatory where Comodoro Rivadavia residents map potholes, water leaks and street lights; every 15 days the reports go to the city government.',
   'https://comodororeporta.com', 'Vecinos de Comodoro Rivadavia',
   'Activo', '2026-12-05', null, false, 'publicado'),

  -- 222 conjuntos de datos de 12 organizaciones; el último actualizado en septiembre de 2026.
  -- Bahía Blanca comparte el primer puesto del Índice de Datos Abiertos de Ciudades.
  ('datos-abiertos-bahia-blanca', 'Datos Abiertos Bahía Blanca', 'buenos-aires', 'Bahía Blanca', false,
   'Gobierno', 'Datos abiertos',
   'Portal de datos abiertos del Municipio de Bahía Blanca: más de 200 conjuntos de datos sobre sueldos, compras, ambiente, cultura y más.',
   'Open data portal of the Bahía Blanca city government: over 200 datasets on salaries, procurement, environment, culture and more.',
   'https://datos.bahia.gob.ar', 'Municipio de Bahía Blanca',
   'Activo', '2026-12-05', null, true, 'publicado'),

  -- Conjuntos actualizados el 4/12/2026. General Pueyrredon comparte el primer puesto del mismo índice.
  ('datos-abiertos-mar-del-plata', 'Datos Abiertos Mar del Plata', 'buenos-aires', 'Mar del Plata', false,
   'Gobierno', 'Datos abiertos',
   'Portal de datos abiertos del Municipio de General Pueyrredon, con cientos de conjuntos de datos de la ciudad que se actualizan seguido.',
   'Open data portal of the General Pueyrredon (Mar del Plata) city government, with hundreds of frequently updated city datasets.',
   'https://datos.mardelplata.gob.ar', 'Municipio de General Pueyrredon',
   'Activo', '2026-12-05', null, true, 'publicado')
on conflict (slug) do nothing;
