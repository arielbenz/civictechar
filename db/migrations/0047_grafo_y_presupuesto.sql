-- Dos herramientas más de Colossus Lab (OpenArg, Tomi), las dos en línea al 22/12/2026:
--   - Grafo del Estado (https://grafo.openarg.org): mapa de organismos y cargos del Estado nacional.
--     Datos con corte al 6/11/2026; metodología en /acerca.
--   - Presupuesto 2027 (https://presupuesto.openarg.org): los presupuestos nacionales 2025 y 2026 y
--     el proyecto 2027. Generado el 23/11/2026. Colossus Lab también lo llama "Presupuesto Abierto",
--     pero ese es el nombre del portal oficial, que ya tiene ficha (presupuesto-abierto) y es una de
--     sus fuentes: va con el título de su página para no confundirlos.
--
-- open_data queda en false: citan sus fuentes, pero no ofrecen descargar sus datos.
-- No carga nada si ya existe el mismo slug o link.

insert into projects (slug, name, province_id, place, is_national, tipo, tema, status, url,
                      open_data, maker, description, description_en, reviewed_on, review)
select v.slug, v.name, null, 'Alcance nacional', true, 'ONG'::project_type, 'Transparencia',
       'Activo'::project_status, v.url, false, 'Colossus Lab', v.description, v.description_en,
       date '2026-12-22', 'publicado'
  from (values
  ('grafo-del-estado', 'Grafo del Estado', 'https://grafo.openarg.org',
   'Mapa interactivo del Estado nacional: quién conduce cada organismo, de quién depende y con qué norma llegó al cargo. Se arma con el Boletín Oficial y datos abiertos del Congreso y la Justicia, y muestra también el presupuesto 2026.',
   'Interactive map of Argentina''s national government: who runs each agency, whom it reports to and which regulation appointed them. Built from the Official Gazette and open data from Congress and the courts; it also shows the 2026 budget.'),
  ('presupuesto-2027', 'Presupuesto 2027', 'https://presupuesto.openarg.org',
   'Explica sin jerga el proyecto de presupuesto nacional 2027 y lo compara con el de 2026: adónde va la plata por tema, ministerio, programa y provincia, qué obras incluye y cuánto se lleva ejecutado del vigente.',
   'Explains Argentina''s 2027 national budget bill in plain language and compares it with 2026: where the money goes by topic, ministry, program and province, which public works it includes and how much of the current budget has been spent.')
  ) as v(slug, name, url, description, description_en)
 where not exists (
   select 1 from projects p
    where p.slug = v.slug or lower(rtrim(p.url, '/')) = lower(rtrim(v.url, '/')));

insert into project_organizations (project_id, organization_id)
select p.id, o.id
  from projects p, organizations o
 where p.slug in ('grafo-del-estado', 'presupuesto-2027') and p.maker = 'Colossus Lab'
   and o.slug = 'colossus-lab'
on conflict do nothing;
