import "server-only";
import { DEMO, db } from "./db";
import { EMAIL_ENABLED, sendEmail } from "./email";
import {
  ALERT_EVERY_MINUTES,
  type ErrorInfo,
  cleanPath,
  errorKey,
  errorMail,
  isControlFlow,
} from "./error-report";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

/**
 * Anota el error y, si no avisamos de ese mismo error en la última hora, les manda un mail a los
 * admins. Se llama desde onRequestError (src/instrumentation.ts) y nunca tira: si la base o el mail
 * fallan, queda solo en los logs.
 */
export async function reportServerError(
  err: unknown,
  request: { path: string; method: string },
  context: { routePath: string; routeType: string },
) {
  if (DEMO || !EMAIL_ENABLED) return;
  const message = err instanceof Error ? err.message : String(err);
  const digest =
    typeof err === "object" && err !== null && "digest" in err
      ? String(err.digest)
      : undefined;
  if (isControlFlow(message, digest)) return;

  const info: ErrorInfo = {
    message: message.slice(0, 2000),
    digest,
    route: context.routePath,
    kind: context.routeType,
    method: request.method,
    path: cleanPath(request.path),
  };
  const key = errorKey(message, context.routePath);
  const sql = db();

  await sql`
    insert into error_alerts (key, message, route) values (${key}, ${info.message}, ${info.route})
    on conflict (key) do update
      set last_seen = now(), count = error_alerts.count + 1, message = excluded.message`;
  // Toma el aviso solo si pasó la hora: si dos instancias fallan a la vez, avisa una sola.
  const [claimed] = await sql<{ count: number }[]>`
    with old as (select count from error_alerts where key = ${key})
    update error_alerts set last_sent_at = now(), count = 0
    where key = ${key}
      and (last_sent_at is null
           or last_sent_at < now() - make_interval(mins => ${ALERT_EVERY_MINUTES}))
    returning (select count from old)::int as count`;
  if (!claimed) return;

  const m = errorMail(info, claimed.count, SITE);
  const admins = await sql<{ email: string }[]>`select email::text from admins`;
  for (const a of admins) await sendEmail(a.email, m.subject, m.text);
}
