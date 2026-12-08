import { afterAll, describe, expect, it } from "vitest";
import { inTx, project, sql, type Tx } from "./helpers";

afterAll(() => sql.end());

/** Inscripción de quien sumó el proyecto, con fecha de envío. */
const submission = (tx: Tx, id: string, ago: string) => tx`
  insert into project_submissions (project_id, email, role, created_at)
  values (${id}, ${id.slice(0, 8) + "@example.org"}, 'autor', now() - ${ago}::interval)`;

const decided = (tx: Tx, id: string, action: string, ago: string) => tx`
  insert into moderation_log (entity, entity_id, action, created_at)
  values ('project', ${id}, ${action}, now() - ${ago}::interval)`;

const remaining = async (tx: Tx, ids: string[]) =>
  (
    await tx`select project_id from project_submissions where project_id in ${tx(ids)}`
  ).map((r) => r.project_id);

describe("purge_old_data (lo que promete el texto legal)", () => {
  it("borra el mail de quien sumó un proyecto 12 meses después de la decisión", () =>
    inTx(async (tx) => {
      const viejo = await project(tx, "decidido-hace-13-meses");
      await submission(tx, viejo, "14 months");
      await decided(tx, viejo, "publicar", "13 months");

      const reciente = await project(tx, "decidido-hace-2-meses");
      await submission(tx, reciente, "14 months");
      await decided(tx, reciente, "publicar", "2 months");

      // Sin historial (cargado a mano): cuenta la fecha del envío.
      const sinHistorial = await project(tx, "sin-historial");
      await submission(tx, sinHistorial, "14 months");

      const rechazado = await project(
        tx,
        "rechazado-hace-13-meses",
        "rechazado",
      );
      await submission(tx, rechazado, "14 months");
      await decided(tx, rechazado, "rechazar", "13 months");

      // Pendiente: nunca se borra, aunque sea viejo.
      const pendiente = await project(tx, "pendiente-viejo", "pendiente");
      await submission(tx, pendiente, "14 months");

      const [r] = await tx`select * from purge_old_data()`;
      expect(r.purged_submissions).toBe(3);
      expect(
        await remaining(tx, [
          viejo,
          reciente,
          sinHistorial,
          rechazado,
          pendiente,
        ]),
      ).toEqual(expect.arrayContaining([reciente, pendiente]));
      expect(
        await remaining(tx, [
          viejo,
          reciente,
          sinHistorial,
          rechazado,
          pendiente,
        ]),
      ).toHaveLength(2);
    }));

  it("saca el mail de los avisos resueltos hace más de 12 meses, no de los pendientes", () =>
    inTx(async (tx) => {
      const id = await project(tx, "con-avisos-viejos");
      await tx`
        insert into project_reports (project_id, kind, message, email, state, resolved_at, created_at)
        values (${id}, 'link', 'resuelto viejo', 'a@example.org', 'resuelto', now() - interval '13 months', now() - interval '14 months'),
               (${id}, 'link', 'resuelto nuevo', 'b@example.org', 'resuelto', now() - interval '1 month', now() - interval '14 months'),
               (${id}, 'link', 'pendiente viejo', 'c@example.org', 'pendiente', null, now() - interval '14 months')`;
      const [r] = await tx`select * from purge_old_data()`;
      expect(r.purged_report_emails).toBe(1);
      const rows =
        await tx`select message, email::text from project_reports where project_id = ${id} order by message`;
      expect(rows).toEqual([
        { message: "pendiente viejo", email: "c@example.org" },
        { message: "resuelto nuevo", email: "b@example.org" },
        { message: "resuelto viejo", email: null },
      ]);
    }));

  it("borra las sesiones vencidas del panel", () =>
    inTx(async (tx) => {
      await tx`insert into admins (email, name) values ('admin-prueba@example.org', 'Admin de prueba')`;
      await tx`
        insert into sessions (id_hash, email, expires_at)
        values ('vencida', 'admin-prueba@example.org', now() - interval '1 day'),
               ('vigente', 'admin-prueba@example.org', now() + interval '1 day')`;
      await tx`select * from purge_old_data()`;
      const left =
        await tx`select id_hash from sessions where email = 'admin-prueba@example.org'`;
      expect(left.map((r) => r.id_hash)).toEqual(["vigente"]);
    }));
});
