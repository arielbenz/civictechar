-- Tres proyectos nuevos, revisados el 4/12/2026: el sitio responde y hay actividad reciente.
-- SITU suma la primera ficha de Santa Cruz. published_at lo completa el trigger al publicar.

insert into projects
  (slug, name, province_id, place, is_national, tipo, tema, description, description_en, url, maker,
   status, reviewed_on, repo_url, open_data, review)
values
  -- Sucesor de DemocracyOS (archivado en la 0015). Repos con commits de diciembre de 2026
  -- (seguimiento de obras y consultas para el Ministerio de Infraestructura bonaerense, entre otros).
  ('democraciaos', 'DemocraciaOS', 'caba', 'CABA', false, 'ONG', 'Participación',
   'Suite de código abierto de Democracia en Red para presupuestos participativos, consultas públicas, co-creación de leyes y seguimiento de metas.',
   'Open-source suite by Democracia en Red for participatory budgeting, public consultations, co-drafting laws and tracking government goals.',
   'https://democraciaos.org', 'Democracia en Red',
   'Activo', '2026-12-04', 'https://github.com/DemocraciaEnRed', false, 'publicado'),

  -- Sistema de Información Territorial Unificado: más de 100 capas públicas y 211 fichas de metadatos;
  -- la última actualizada en agosto de 2025.
  ('situ-santa-cruz', 'SITU Santa Cruz', 'santa-cruz', 'Santa Cruz', false, 'Gobierno', 'Datos abiertos',
   'Mapa público de Santa Cruz con datos del Estado provincial: hospitales, censo, áreas protegidas y más, con geoservicios y metadatos descargables.',
   'Public map of Santa Cruz with provincial government data: hospitals, census, protected areas and more, with downloadable geoservices and metadata.',
   'https://situ.santacruz.gob.ar/portal/', 'Gobierno de la Provincia de Santa Cruz',
   'Activo', '2026-12-04', null, true, 'publicado'),

  -- "Una herramienta creada por vecinos" (el sitio no da nombres). 4.870 reportes; arman informes
  -- quincenales que presentan a la Municipalidad y al Concejo Deliberante.
  ('la-plata-reporta', 'La Plata Reporta', 'buenos-aires', 'La Plata', false, 'Vecinos', 'Reclamos',
   'Mapa público donde vecinos de La Plata reportan calles rotas, luminarias y basura; cada 15 días presentan los reportes al Municipio.',
   'Public map where La Plata residents report broken streets, street lights and garbage; every 15 days the reports go to the city government.',
   'https://laplatareporta.com', 'Vecinos de La Plata',
   'Activo', '2026-12-04', null, false, 'publicado')
on conflict (slug) do nothing;
