-- Doble confirmación del newsletter: el mail entra a la lista recién cuando la persona aprieta
-- el link que le llega. Así nadie puede anotar un mail ajeno.
-- El link de confirmación usa el mismo token que la baja (ya es secreto y es de esa persona).

alter table newsletter_subscribers
  add column confirmed_at    timestamptz,
  add column confirm_sent_at timestamptz;   -- para no mandar el mail de confirmación más de una vez cada 10 minutos

-- Quienes ya estaban suscriptos quedan confirmados.
update newsletter_subscribers set confirmed_at = created_at;

-- Si se vuelve a suscribir alguien que se había dado de baja, tiene que confirmar otra vez.
-- Si ya estaba suscripto y confirmado, no cambia nada.
create or replace function subscribe_newsletter(p_email text)
returns uuid
language sql
as $$
  insert into newsletter_subscribers (email) values (lower(trim(p_email)))
  on conflict (email) do update set
    unsubscribed_at = null,
    confirmed_at = case when newsletter_subscribers.unsubscribed_at is null
                        then newsletter_subscribers.confirmed_at end
  returning unsubscribe_token
$$;
