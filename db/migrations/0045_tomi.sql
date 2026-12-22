-- Tomi (https://tomi.openarg.org): asistente de IA para diseñar políticas públicas, de Colossus Lab,
-- los mismos de OpenArg. Se lanzó en agosto de 2026 y sigue en beta, pero está abierto a cualquiera
-- con cuenta de Google (15 créditos gratis por mes): por eso entra como Activo y no como Prototipo.
--
-- "Más de 7.700 casos" es el contador de su portada al 22/12/2026; en otros textos el sitio dice
-- "más de 8.000". open_data queda en false: muestra los casos, pero no ofrece descargarlos.
--
-- No carga nada si ya existe el mismo slug o link.

insert into projects (slug, name, province_id, place, is_national, tipo, tema, status, url,
                      open_data, maker, description, description_en, reviewed_on, review)
select v.slug, v.name, null, 'Alcance nacional', true, 'ONG'::project_type, 'Inteligencia artificial',
       'Activo'::project_status, v.url, false, v.maker, v.description, v.description_en,
       date '2026-12-22', 'publicado'
  from (values
  ('tomi', 'Tomi', 'https://tomi.openarg.org', 'Colossus Lab',
   'Asistente de IA para diseñar políticas públicas en ocho pasos, desde definir el problema hasta redactar la propuesta. Cita la normativa que corresponde y más de 7.700 casos de otros gobiernos. Lo pueden usar funcionarios y vecinos.',
   'AI assistant for designing public policy in eight steps, from defining the problem to drafting the proposal. It cites the applicable law and more than 7,700 cases from other governments. Open to public officials and residents alike.')
  ) as v(slug, name, url, maker, description, description_en)
 where not exists (
   select 1 from projects p
    where p.slug = v.slug or lower(rtrim(p.url, '/')) = lower(rtrim(v.url, '/')));

insert into project_organizations (project_id, organization_id)
select p.id, o.id
  from projects p, organizations o
 where p.slug = 'tomi' and p.maker = 'Colossus Lab' and o.slug = 'colossus-lab'
on conflict do nothing;
