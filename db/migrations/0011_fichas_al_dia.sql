-- Fichas al día.
--
-- 1. Estado "Sin novedades": no hay señales recientes de actividad, pero tampoco de que el proyecto haya
--    terminado. Es lo que pone el robot de links cuando un sitio falla tres semanas seguidas (antes pasaba
--    a "Pausado", que da a entender que alguien lo frenó).
-- 2. Reportes de fichas: cualquiera puede avisar desde la ficha que un dato cambió. Entran como pendientes
--    y un admin los resuelve en /admin/reportes.
--
-- El valor nuevo del enum no se puede usar en esta misma transacción: acá solo se agrega.

alter type project_status add value if not exists 'Sin novedades' after 'Pausado';

create table project_reports (
  id          uuid primary key default gen_random_uuid(),
  project_id  uuid not null references projects (id) on delete cascade,
  kind        text not null check (kind in ('cerro', 'link', 'datos', 'novedades')),
  message     text not null check (char_length(message) between 5 and 600),
  email       citext check (email is null or email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  is_member   boolean not null default false,       -- dice ser parte del proyecto
  lang        text not null default 'es' check (lang in ('es', 'en')),
  state       text not null default 'pendiente' check (state in ('pendiente', 'resuelto', 'descartado')),
  created_at  timestamptz not null default now(),
  resolved_at timestamptz,
  resolved_by citext
);

create index project_reports_pending_idx on project_reports (created_at) where state = 'pendiente';

-- Valida y guarda un reporte. Solo sobre proyectos publicados, y con un tope de pendientes por proyecto
-- para que un spam no llene la cola.
create or replace function report_project(
  p_slug text, p_kind text, p_message text, p_email text, p_is_member boolean, p_lang text
) returns uuid
language plpgsql
as $$
declare
  v_project uuid;
  v_id uuid;
begin
  select id into v_project from projects where slug = p_slug and review = 'publicado';
  if v_project is null then
    raise exception 'Proyecto no encontrado';
  end if;
  if (select count(*) from project_reports where project_id = v_project and state = 'pendiente') >= 20 then
    raise exception 'Demasiados reportes pendientes';
  end if;
  insert into project_reports (project_id, kind, message, email, is_member, lang)
  values (v_project, p_kind, trim(p_message), nullif(lower(trim(p_email)), ''),
          coalesce(p_is_member, false), coalesce(p_lang, 'es'))
  returning id into v_id;
  return v_id;
end $$;
