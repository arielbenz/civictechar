-- Sumar un proyecto ahora pide quién lo hace (projects.maker) y su link (projects.maker_url), los dos
-- opcionales. Antes el envío dejaba maker en null y quien moderaba tenía que buscarlo y cargarlo
-- después desde Proyectos publicados.
--
-- Se borra la versión anterior: con dos parámetros más, create or replace crearía otra función con
-- el mismo nombre y las llamadas de 14 argumentos quedarían ambiguas.

drop function if exists submit_project(
  text, text, text, text, text, text, project_type, project_status,
  text[], boolean, text, text, submitter_role, text
);

create function submit_project(
  p_name text, p_url text, p_description text, p_province_id text, p_place text,
  p_tema text, p_tipo project_type, p_status project_status,
  p_help_wanted text[], p_open_data boolean, p_repo_url text,
  p_email text, p_role submitter_role, p_submitter_name text default null,
  p_maker text default null, p_maker_url text default null
) returns uuid
language plpgsql
as $$
declare
  v_id uuid;
  v_slug text := slugify(p_name);
  v_national boolean := p_province_id is null;
begin
  if coalesce(trim(p_name), '') = '' or coalesce(trim(p_description), '') = '' then
    raise exception 'Faltan el nombre o la descripción';
  end if;
  if char_length(p_description) > 160 then
    raise exception 'La descripción tiene que tener hasta 160 caracteres';
  end if;
  if char_length(trim(p_maker)) > 120 then
    raise exception 'Quién lo hace tiene que tener hasta 120 caracteres';
  end if;
  if p_status = 'Sin revisar' then
    raise exception 'Estado inválido';
  end if;
  if v_slug = '' then
    v_slug := 'proyecto';
  end if;
  -- Slug único aunque se repita el nombre.
  if exists (select 1 from projects where slug = v_slug) then
    v_slug := v_slug || '-' || substr(gen_random_uuid()::text, 1, 6);
  end if;

  insert into projects (slug, name, url, description, province_id, place, is_national,
                        tema, tipo, status, help_wanted, open_data, repo_url, maker, maker_url, review)
  values (v_slug, trim(p_name), normalize_url(p_url), trim(p_description), p_province_id,
          case when v_national then 'Alcance nacional' else nullif(trim(p_place), '') end,
          v_national, p_tema, p_tipo, p_status, coalesce(p_help_wanted, '{}'),
          coalesce(p_open_data, false), normalize_url(p_repo_url),
          nullif(trim(p_maker), ''), normalize_url(p_maker_url), 'pendiente')
  returning id into v_id;

  insert into project_submissions (project_id, email, name, role)
  values (v_id, lower(trim(p_email)), nullif(trim(p_submitter_name), ''), p_role);

  return v_id;
end $$;
