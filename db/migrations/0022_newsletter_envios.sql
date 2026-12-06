-- Envío del newsletter mensual desde el panel.
-- Una edición por mes (el proyecto del mes) y una fila por cada mail que salió bien: si el envío
-- se corta a la mitad, volver a apretar "Enviar" manda solo a quienes faltan, sin duplicar.

create table newsletter_issues (
  month       date primary key check (extract(day from month) = 1),
  project_id  uuid not null references projects (id),
  intro_es    text check (char_length(intro_es) <= 1000),
  intro_en    text check (char_length(intro_en) <= 1000),
  sent_by     citext not null,
  started_at  timestamptz not null default now(),
  finished_at timestamptz
);

create table newsletter_deliveries (
  month   date not null references newsletter_issues (month) on delete cascade,
  email   citext not null references newsletter_subscribers (email) on delete cascade,
  sent_at timestamptz not null default now(),
  primary key (month, email)
);
