-- Cada ficha enlaza a su registro en el Civic Tech Field Guide (civictech.guide), cuando lo tiene: suma
-- confianza y es un ida y vuelta con el directorio que más se cita del sector.
-- Los 18 de abajo salen de `npm run cruce:field-guide` contra producción el 18/12/2026: coinciden por el
-- mismo link o el mismo nombre. Se revisaron a mano: "Open Council" es la página de transparencia del
-- Consejo de la Magistratura (el mismo link), y el registro de CELE enlaza al sitio del observatorio.
-- App Ciudadana salía como coincidencia por un error del cruce (comparaba los links de Google Play sin
-- el ?id= de la app) y quedó afuera. Los registros se abrieron ese día y responden.

alter table projects
  add column field_guide_url text
    check (field_guide_url ~ '^https://civictech\.guide/projects/[a-z0-9-]+$');

-- La misma vista que en 0035, con el link al Field Guide al final.
create or replace view public_projects as
select p.id, p.slug, p.name, p.province_id, pr.name as province_name, p.place, p.is_national,
       p.tipo, p.tema, p.description, p.url, p.maker, p.logo_url, p.status, p.reviewed_on,
       p.repo_url, p.open_data, p.help_wanted, p.featured_month, p.published_at,
       (select count(*) from project_likes l where l.project_id = p.id)::int as likes,
       p.description_en,
       p.maker_url,
       p.field_guide_url
from projects p
left join provinces pr on pr.id = p.province_id
where p.review = 'publicado';

update projects set field_guide_url = v.url
  from (values
  ('a-que-precio', 'https://civictech.guide/projects/a-que-precio'), -- mismo link: A qué precio?
  ('boti', 'https://civictech.guide/projects/boti'), -- mismo link: Boti
  ('caminos-de-la-villa', 'https://civictech.guide/projects/caminos-de-la-villa'), -- mismo link: Caminos de la Villa
  ('chequeo-colectivo', 'https://civictech.guide/projects/chequeo-colectivo'), -- mismo link: Chequeo Colectivo
  ('datos-concepcion', 'https://civictech.guide/projects/datos-concepcion'), -- mismo link: Datos Concepción
  ('democraciaos', 'https://civictech.guide/projects/democraciaos'), -- mismo link: DemocraciaOS
  ('derecho-al-dato', 'https://civictech.guide/projects/derecho-al-dato'), -- mismo link: Derecho al Dato
  ('desconfio', 'https://civictech.guide/projects/desconfio'), -- mismo link: Desconfío
  ('edia', 'https://civictech.guide/projects/edia'), -- mismo nombre: EDIA
  ('mapa-de-transparencia-del-estado', 'https://civictech.guide/projects/mapa-de-transparencia-del-estado-argentino'), -- mismo link: Mapa de Transparencia del Estado Argentino
  ('observatorio-de-legislacion-en-libertad-de-expresion', 'https://civictech.guide/projects/centro-de-estudios-en-libertad-de-expresion-y-acceso-a-la-informacion-cele'), -- mismo link: Centro de Estudios en Libertad de Expresión y Acceso a la información (CELE)
  ('presupuesto-participativo-raiz', 'https://civictech.guide/projects/presupuesto-participativo-raiz'), -- mismo nombre: Presupuesto Participativo Raíz
  ('publielectoral', 'https://civictech.guide/projects/publielectoral'), -- mismo link: PubliElectoral
  ('quiero-mis-datos', 'https://civictech.guide/projects/quiero-mis-datos'), -- mismo link: Quiero Mis Datos
  ('reverso', 'https://civictech.guide/projects/reverso'), -- mismo link: Reverso
  ('rosario-participa', 'https://civictech.guide/projects/rosario-participa'), -- mismo link: Rosario Participa
  ('transparencia-del-consejo-de-la-magistratura', 'https://civictech.guide/projects/open-council'), -- mismo link: Open   Council
  ('tuits-borrados', 'https://civictech.guide/projects/tuits-borrados')  -- mismo link: Tuits borrados
  ) as v(slug, url)
 where projects.slug = v.slug and projects.field_guide_url is null;
