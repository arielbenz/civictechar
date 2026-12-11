import { afterAll, describe, expect, it } from "vitest";
import { inTx, project, sql, type Tx } from "./helpers";

afterAll(() => sql.end());

const changes = (tx: Tx, id: string) => tx`
  select from_status, to_status from project_status_changes
  where project_id = ${id} order by id`;

describe("historial de estados (project_status_changes)", () => {
  it("guarda el estado con el que entra un proyecto", () =>
    inTx(async (tx) => {
      const id = await project(tx, "historial-alta");
      expect(await changes(tx, id)).toEqual([
        { from_status: null, to_status: "Activo" },
      ]);
    }));

  it("guarda cada cambio de estado, con el de antes y el nuevo", () =>
    inTx(async (tx) => {
      const id = await project(tx, "historial-cambios");
      await tx`update projects set status = 'Sin novedades' where id = ${id}`;
      await tx`update projects set status = 'Archivado' where id = ${id}`;
      expect(await changes(tx, id)).toEqual([
        { from_status: null, to_status: "Activo" },
        { from_status: "Activo", to_status: "Sin novedades" },
        { from_status: "Sin novedades", to_status: "Archivado" },
      ]);
    }));

  it("no guarda nada si el estado no cambia", () =>
    inTx(async (tx) => {
      const id = await project(tx, "historial-igual");
      await tx`update projects set status = 'Activo', reviewed_on = '2026-12-11' where id = ${id}`;
      await tx`update projects set name = 'Otro nombre' where id = ${id}`;
      expect(await changes(tx, id)).toHaveLength(1);
    }));

  it("se borra con el proyecto", () =>
    inTx(async (tx) => {
      const id = await project(tx, "historial-borrado");
      await tx`update projects set status = 'Pausado' where id = ${id}`;
      await tx`delete from projects where id = ${id}`;
      expect(await changes(tx, id)).toHaveLength(0);
    }));

  it("todos los proyectos tienen un estado de partida", () =>
    inTx(async (tx) => {
      const sin = await tx`
        select p.slug from projects p
        where not exists (select 1 from project_status_changes c where c.project_id = p.id)`;
      expect(sin).toEqual([]);
    }));
});
