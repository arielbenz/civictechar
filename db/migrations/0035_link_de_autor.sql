-- Link de quien hace el proyecto (projects.maker_url), para cuando "Hecho por" es una persona o un
-- grupo sin organización: las organizaciones ya tienen su página, las personas no. Se muestra en la
-- ficha y en la tarjeta del mapa, y se edita desde Proyectos publicados.

alter table projects
  add column maker_url text check (maker_url ~* '^https?://[^[:space:]/]+');

-- La vista pública suma la columna al final (create or replace view solo deja agregar al final).
create or replace view public_projects as
select p.id, p.slug, p.name, p.province_id, pr.name as province_name, p.place, p.is_national,
       p.tipo, p.tema, p.description, p.url, p.maker, p.logo_url, p.status, p.reviewed_on,
       p.repo_url, p.open_data, p.help_wanted, p.featured_month, p.published_at,
       (select count(*) from project_likes l where l.project_id = p.id)::int as likes,
       p.description_en,
       p.maker_url
from projects p
left join provinces pr on pr.id = p.province_id
where p.review = 'publicado';

-- Pedido del 9/12/2026: el LinkedIn de Claudiana Pereson, que hace Alerta Crecida Arroyo Leyes.
-- Solo si sigue siendo ella quien figura y todavía no tiene link.
update projects
   set maker_url = 'https://www.linkedin.com/in/claudianapereson/'
 where slug = 'alerta-crecida-arroyo-leyes' and maker = 'Claudiana Pereson' and maker_url is null;
