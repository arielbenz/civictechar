-- Historial de estados: cada vez que un proyecto cambia de estado (Activo, Pausado, Sin novedades…) queda
-- una fila con el estado de antes, el nuevo y la fecha. Sirve para medir cuántos proyectos siguen
-- funcionando y cuánto duran, para el informe anual (ver docs/roadmap.md, etapa 1).
--
-- Lo guarda un trigger, así no importa por dónde cambie el estado: el panel, el robot de links o una
-- migración. No hay datos personales: solo el proyecto, los estados y la fecha.

create table project_status_changes (
  id          bigint generated always as identity primary key,
  project_id  uuid not null references projects (id) on delete cascade,
  -- null en la primera fila de cada proyecto: el estado con el que entró (o el de hoy, para los que ya
  -- estaban al crear esta tabla).
  from_status project_status,
  to_status   project_status not null,
  changed_at  timestamptz not null default now()
);

create index project_status_changes_project_idx on project_status_changes (project_id, changed_at);

create or replace function log_project_status()
returns trigger language plpgsql as $$
begin
  if tg_op = 'INSERT' then
    insert into project_status_changes (project_id, from_status, to_status)
    values (new.id, null, new.status);
  elsif old.status is distinct from new.status then
    insert into project_status_changes (project_id, from_status, to_status)
    values (new.id, old.status, new.status);
  end if;
  return null;
end $$;

-- after: la fila ya existe (la referencia a projects anda) y el estado es el definitivo, después de
-- projects_touch.
create trigger projects_status_log after insert or update of status on projects
for each row execute function log_project_status();

-- Punto de partida: el estado de hoy de cada proyecto que ya existe. Lo de antes no se sabe (la única
-- pista es reviewed_on, la fecha de la última revisión).
insert into project_status_changes (project_id, from_status, to_status)
select id, null, status from projects;
