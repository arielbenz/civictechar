-- Tres registros públicos de filtraciones de datos en la Argentina, abiertos y revisados el 29/12/2026.
--
--   - filtraciones.ar: al pie dice "Creado por Pablo Fredrikson (Pelado Nerd)". 38 casos desde 2017.
--   - brechasar.com: del mismo autor (lo presentó junto con el anterior el 28/12/2026). Muestra los mismos
--     casos, tomados de filtraciones.ar, y suma guías para quien fue afectado. El diseño es de brechas.es, de
--     midudev (MIT); no enlaza un repositorio propio, así que va sin repo_url.
--   - BRECHAR: de Universe, la empresa de Lucho Cecchini. 201 incidentes de 2026, el último del 28/12.
--
-- Van en Transparencia: el tema Seguridad es para la inseguridad en el barrio.
-- Las descripciones aclaran que hay casos sin confirmar: nombran a organizaciones reales.
--
-- No carga nada si ya existe el mismo slug o link.

insert into projects (slug, name, province_id, place, is_national, tipo, tema, status, url,
                      open_data, maker, description, description_en, reviewed_on, review)
select v.slug, v.name, null, 'Alcance nacional', true, v.tipo::project_type, 'Transparencia',
       'Activo'::project_status, v.url, true, v.maker, v.description, v.description_en,
       date '2026-12-29', 'publicado'
  from (values
  ('filtraciones-ar', 'filtraciones.ar', 'Vecinos', 'https://filtraciones.ar', 'Pablo Fredrikson',
   'Registro público de filtraciones de datos personales en la Argentina. Cada caso dice qué datos quedaron expuestos, qué riesgo tienen, con qué fuente se documentó y si está confirmado, en duda o desmentido.',
   'Public record of personal data leaks in Argentina. Each case shows which data was exposed, the risk it carries, the source that documents it and whether it is confirmed, unconfirmed or denied.'),
  ('brechasar', 'brechasar.com', 'Vecinos', 'https://brechasar.com', 'Pablo Fredrikson',
   'Guías para saber qué hacer si se filtró tu DNI, tu CUIL, una contraseña, una tarjeta o tu historia clínica, junto con los casos conocidos en el país. Los casos salen del registro de filtraciones.ar.',
   'Guides on what to do if your national ID, tax ID, password, bank card or medical records were leaked, alongside known cases in Argentina. The cases come from the filtraciones.ar record.'),
  ('brechar', 'BRECHAR', 'Emprendimiento', 'https://www.brechar.ar', 'Universe',
   'Mapa y registro de los incidentes de ciberseguridad conocidos en la Argentina desde enero de 2026, por provincia y rubro. Cada uno lleva su fuente y su estado: muchos son dichos de los atacantes, sin confirmar.',
   'Map and record of cybersecurity incidents reported in Argentina since January 2026, by province and sector. Each one has its source and status: many are attackers'' claims that remain unconfirmed.')
  ) as v(slug, name, tipo, url, maker, description, description_en)
 where not exists (
   select 1 from projects p
    where p.slug = v.slug or lower(rtrim(p.url, '/')) = lower(rtrim(v.url, '/')));
