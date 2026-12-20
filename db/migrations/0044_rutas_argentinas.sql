-- Rutas Argentinas (https://rutasargentinas.net): seguimiento independiente de las rutas nacionales
-- concesionadas, tramo por tramo. Se abrió el 20/12/2026: datos al 26/10/2026, fuentes etiquetadas
-- (oficial, prensa o estimación propia) y fotos que manda la gente desde la ruta.
--
-- Sin autor con nombre: sus términos dicen que lo opera "una persona física con domicilio en la
-- República Argentina". Entra con el mismo criterio que municipios-argentinos (0019): quien lo hace
-- figura con el nombre del sitio. Fue una decisión explícita, aunque la 0042 dejó afuera a otros
-- proyectos sin autor conocido.
--
-- No carga nada si ya existe el mismo slug o link.

insert into projects (slug, name, province_id, place, is_national, tipo, tema, status, url,
                      open_data, maker, description, description_en, reviewed_on, review)
select v.slug, v.name, null, 'Alcance nacional', true, 'Vecinos'::project_type, 'Transparencia',
       'Activo'::project_status, v.url, true, v.maker, v.description, v.description_en,
       date '2026-12-20', 'publicado'
  from (values
  ('rutas-argentinas', 'Rutas Argentinas', 'https://rutasargentinas.net', 'Rutas Argentinas',
   'Sigue los 16 tramos de rutas nacionales concesionadas a empresas (9.145 km en 14 provincias): quién administra cada uno, qué obras e inversión comprometió y cuánto cobra de peaje, con la fuente de cada dato.',
   'Tracks the 16 stretches of national highways run by private concessions (9,145 km across 14 provinces): who operates each one, what works and investment they committed to and what tolls they charge, with a source for every figure.')
  ) as v(slug, name, url, maker, description, description_en)
 where not exists (
   select 1 from projects p
    where p.slug = v.slug or lower(rtrim(p.url, '/')) = lower(rtrim(v.url, '/')));
