import { afterAll, describe, expect, it } from "vitest";
import { failure, inTx, project, sql } from "./helpers";

afterAll(() => sql.end());

describe("organizaciones", () => {
  it("acepta solo los tipos conocidos y slugs prolijos", () =>
    inTx(async (tx) => {
      expect(
        await failure(
          tx,
          (sp) =>
            sp`insert into organizations (slug, name, kind) values ('una-org', 'Una org', 'Empresa')`,
        ),
      ).toMatch(/organizations_kind_check/);
      expect(
        await failure(
          tx,
          (sp) =>
            sp`insert into organizations (slug, name, kind) values ('Mal Slug', 'Una org', 'ONG')`,
        ),
      ).toMatch(/organizations_slug_check/);
    }));

  it("un proyecto puede tener varias y, si se borra, se van sus vínculos (no la organización)", () =>
    inTx(async (tx) => {
      const p = await project(tx, "con-dos-orgs");
      const [a] =
        await tx`insert into organizations (slug, name, kind) values ('org-a', 'Org A', 'ONG') returning id`;
      const [b] =
        await tx`insert into organizations (slug, name, kind) values ('org-b', 'Org B', 'Universidad') returning id`;
      await tx`insert into project_organizations values (${p}, ${a.id}), (${p}, ${b.id})`;
      await tx`delete from projects where id = ${p}`;
      const [{ links }] =
        await tx`select count(*)::int as links from project_organizations where project_id = ${p}`;
      const [{ orgs }] =
        await tx`select count(*)::int as orgs from organizations where slug in ('org-a', 'org-b')`;
      expect({ links, orgs }).toEqual({ links: 0, orgs: 2 });
    }));
});
