-- Dos proyectos de alcance nacional, revisados el 5/12/2026: el sitio responde y hay actividad reciente.
-- published_at lo completa el trigger al publicar.

insert into projects
  (slug, name, province_id, place, is_national, tipo, tema, description, description_en, url, maker,
   status, reviewed_on, repo_url, open_data, review)
values
  -- Sitio independiente (el sitio no da nombres; se difundió desde X). Empezó con los 135 partidos
  -- bonaerenses y en octubre de 2026 pasó a los 2.280 del país. Última actualización: 5/10/2026.
  ('municipios-argentinos', 'Municipios Argentinos', null, 'Alcance nacional', true, 'Vecinos', 'Transparencia',
   'Índice de los 2.280 gobiernos locales del país: transparencia, servicios, seguridad y control externo, con un mapa para buscar cada municipio y la fuente oficial de cada dato.',
   'Index of Argentina''s 2,280 local governments: transparency, services, security and external audits, with a map to look up each municipality and the official source of every figure.',
   'https://municipiosargentinos.net', 'Municipios Argentinos',
   'Activo', '2026-12-05', null, true, 'publicado'),

  -- De NewsData (medio de datos). Salió en septiembre de 2026; consulta las fuentes oficiales en vivo
  -- y tiene un bot de Telegram.
  ('radar-de-datos-abiertos', 'Radar de Datos Abiertos', null, 'Alcance nacional', true, 'ONG', 'Datos abiertos',
   'Reúne en un solo lugar lo que publican los organismos oficiales de Nación, varias provincias y municipios, con filtros por jurisdicción y período.',
   'Gathers in one place what official bodies publish across the national government, several provinces and cities, with filters by jurisdiction and time period.',
   'https://newsdata.com.ar/radar.php', 'NewsData',
   'Activo', '2026-12-05', null, true, 'publicado')
on conflict (slug) do nothing;
