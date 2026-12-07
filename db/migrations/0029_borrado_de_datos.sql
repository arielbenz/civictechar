-- Lo que el texto legal promete borrar, se borra (ver "Cuánto tiempo los guardamos" en /legales):
-- · El mail de quien sumó un proyecto: 12 meses después de publicarlo o rechazarlo.
-- · El mail que se deja al avisar que una ficha cambió: 12 meses después de resolverlo.
-- · El mail del newsletter: al darse de baja (antes quedaba guardado, marcado como baja).
-- · Las sesiones vencidas del panel (no se borraban hasta cerrar sesión).
-- Las tres primeras las corre purge_old_data(), que llama el robot semanal; la baja borra en el momento.

-- ───── Newsletter: la baja borra el mail ─────

-- Para las cuentas del panel (altas y bajas por mes) alcanza con las fechas: sin el mail.
create table newsletter_unsubscribes (
  subscribed_on   date not null,
  unsubscribed_on date not null
);
create index newsletter_unsubscribes_on_idx on newsletter_unsubscribes (unsubscribed_on);

-- Cuántos mails salieron en cada edición. Antes se contaban las filas de newsletter_deliveries,
-- que se borran con la persona cuando se da de baja.
alter table newsletter_issues add column sent int not null default 0;
update newsletter_issues i
   set sent = (select count(*) from newsletter_deliveries d where d.month = i.month);

-- Quienes ya se habían dado de baja: quedan las fechas y se borra el mail.
insert into newsletter_unsubscribes (subscribed_on, unsubscribed_on)
select created_at::date, unsubscribed_at::date
  from newsletter_subscribers where unsubscribed_at is not null;
delete from newsletter_subscribers where unsubscribed_at is not null;

create or replace function unsubscribe_newsletter(p_token uuid)
returns boolean
language plpgsql
as $$
begin
  with gone as (
    delete from newsletter_subscribers where unsubscribe_token = p_token
    returning created_at
  )
  insert into newsletter_unsubscribes (subscribed_on, unsubscribed_on)
  select created_at::date, current_date from gone;
  return found;
end $$;

-- ───── Limpieza periódica ─────

create or replace function purge_old_data()
returns table (purged_submissions int, purged_report_emails int, purged_sessions int)
language plpgsql
as $$
declare
  n_sub int;
  n_rep int;
  n_ses int;
begin
  -- Inscripciones de proyectos ya decididos hace más de 12 meses. La fecha de la decisión es la
  -- última vez que se publicó o rechazó en el historial; sin historial, la del envío.
  delete from project_submissions s
   using projects p
   where p.id = s.project_id
     and p.review <> 'pendiente'
     and coalesce(
           (select max(l.created_at) from moderation_log l
             where l.entity = 'project' and l.entity_id = p.id
               and l.action in ('publicar', 'rechazar')),
           s.created_at
         ) < now() - interval '12 months';
  get diagnostics n_sub = row_count;

  -- Avisos de fichas resueltos o descartados hace más de 12 meses: queda el aviso, sin el mail.
  update project_reports set email = null
   where email is not null and state <> 'pendiente'
     and coalesce(resolved_at, created_at) < now() - interval '12 months';
  get diagnostics n_rep = row_count;

  delete from sessions where expires_at < now();
  get diagnostics n_ses = row_count;

  return query select n_sub, n_rep, n_ses;
end $$;
