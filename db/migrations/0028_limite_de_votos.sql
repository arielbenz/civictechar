-- Límite de votos por IP ("Me sirvió" y votos de problemas): sin esto, un script con ids de
-- votante inventados podía sumarle miles de votos a cualquier ficha.
-- No se guarda la IP: se guarda un hash con una sal secreta (acá abajo) y la fecha, así no se puede
-- volver a la IP ni seguir a alguien de un día al otro. Las filas se borran a las 24 horas.

create table app_secrets (
  name  text primary key,
  value text not null
);
insert into app_secrets (name, value)
values ('vote_salt', encode(gen_random_bytes(32), 'hex'))
on conflict (name) do nothing;

create table vote_hits (
  ip_hash text not null,
  at      timestamptz not null default now()
);
create index vote_hits_ip_idx on vote_hits (ip_hash, at);
create index vote_hits_at_idx on vote_hits (at);

-- true si esa IP todavía puede votar (y anota el voto); false si ya llegó a p_max en la última hora.
create or replace function vote_allowed(p_ip text, p_max int)
returns boolean
language plpgsql
as $$
declare
  h text;
  n int;
begin
  h := encode(digest(p_ip || ':' || current_date::text || ':' ||
                     (select value from app_secrets where name = 'vote_salt'), 'sha256'), 'hex');
  delete from vote_hits where at < now() - interval '24 hours';
  select count(*) into n from vote_hits where ip_hash = h and at > now() - interval '1 hour';
  if n >= p_max then
    return false;
  end if;
  insert into vote_hits (ip_hash) values (h);
  return true;
end $$;
