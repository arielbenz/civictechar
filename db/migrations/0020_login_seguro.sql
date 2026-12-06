-- Login del panel más seguro (ver src/lib/auth.ts).

-- El link de un mail solo sirve en el navegador donde se pidió: se guarda el hash de una
-- cookie de ese navegador. Los links pedidos antes de esta migración no tienen y dejan de servir.
alter table login_tokens add column if not exists browser_hash text;
-- Para limitar los pedidos por mail (3 cada 15 minutos).
alter table login_tokens add column if not exists created_at timestamptz not null default now();
create index if not exists login_tokens_email_created_idx on login_tokens (email, created_at);

-- Sesiones: vencen tras 7 días sin uso (además del máximo de 30) y guardan desde dónde se
-- abrieron, para la lista de sesiones activas.
alter table sessions add column if not exists last_seen_at timestamptz not null default now();
alter table sessions add column if not exists user_agent text;
alter table sessions add column if not exists country text;
create index if not exists sessions_email_idx on sessions (email);

-- Registro de ingresos al panel. Se guarda el navegador y el país (de Vercel), no la IP.
create table if not exists admin_logins (
  id         bigint generated always as identity primary key,
  email      citext not null references admins (email) on delete cascade,
  created_at timestamptz not null default now(),
  user_agent text,
  country    text
);
create index if not exists admin_logins_email_idx on admin_logins (email, created_at desc);

-- Las sesiones de antes usaban otra cookie (ct_session, en "/"); la nueva es ct_admin, solo en "/admin":
-- se cierran todas y hay que volver a entrar una vez.
delete from sessions;
