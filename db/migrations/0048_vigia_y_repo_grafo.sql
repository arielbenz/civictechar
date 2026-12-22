-- Vigía (https://vigia.openarg.org), también de Colossus Lab: alertas y resúmenes del Boletín Oficial,
-- el Congreso y el BCRA. Gratis, con cuenta de Google. Código abierto (MIT).
-- La ficha no dice cuántas normas tiene: el sitio da dos números muy distintos (990+ y 533.000+).
--
-- Corrige además grafo-del-estado (0047): publica sus datos en /export/v1 y su código es abierto.
--
-- Revisados el 22/12/2026 y afuera por ahora:
--   - Radar PBA (radarpba.com): no abre, su dominio apunta a una dirección reservada (192.0.2.2).
--   - Monitor HCDN (hcdn.openarg.org): abre, pero sus datos de 2026 llegan al 5 de marzo.
--
-- No carga nada si ya existe el mismo slug o link, y no pisa un repositorio cargado antes.

insert into projects (slug, name, province_id, place, is_national, tipo, tema, status, url, repo_url,
                      open_data, maker, description, description_en, reviewed_on, review)
select v.slug, v.name, null, 'Alcance nacional', true, 'ONG'::project_type, 'Transparencia',
       'Activo'::project_status, v.url, v.repo, false, 'Colossus Lab', v.description, v.description_en,
       date '2026-12-22', 'publicado'
  from (values
  ('vigia', 'Vigía', 'https://vigia.openarg.org', 'https://github.com/colossus-lab/vigia',
   'Sigue el Boletín Oficial, los proyectos del Congreso y las normas del Banco Central, los resume con IA en lenguaje claro y avisa por mail cuando sale algo del tema que elegiste. También muestra en qué estado está cada DNU. Pide una cuenta gratuita.',
   'Tracks Argentina''s Official Gazette, bills in Congress and Central Bank rules, sums them up in plain language with AI and emails you when something on your chosen topic comes out. It also shows the status of each emergency decree. Requires a free account.')
  ) as v(slug, name, url, repo, description, description_en)
 where not exists (
   select 1 from projects p
    where p.slug = v.slug or lower(rtrim(p.url, '/')) = lower(rtrim(v.url, '/')));

insert into project_organizations (project_id, organization_id)
select p.id, o.id
  from projects p, organizations o
 where p.slug = 'vigia' and p.maker = 'Colossus Lab' and o.slug = 'colossus-lab'
on conflict do nothing;

update projects
   set open_data = true, repo_url = 'https://github.com/colossus-lab/grafo-estado-argentino-v2'
 where slug = 'grafo-del-estado' and repo_url is null;
