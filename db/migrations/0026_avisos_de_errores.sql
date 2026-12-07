-- Avisos de errores del servidor (src/instrumentation.ts): una fila por error distinto, para
-- mandar como mucho un mail por hora por cada uno. En Vercel cada pedido puede correr en otra
-- instancia, así que el "ya avisamos" tiene que vivir acá y no en memoria.

create table error_alerts (
  key          text primary key,          -- mensaje normalizado + ruta (ver src/lib/error-report.ts)
  message      text not null,
  route        text not null,
  first_seen   timestamptz not null default now(),
  last_seen    timestamptz not null default now(),
  last_sent_at timestamptz,
  count        int not null default 1
);
