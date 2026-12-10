import { afterAll, describe, expect, it } from "vitest";
import { failure, inTx, project, sql, type Tx } from "./helpers";

afterAll(() => sql.end());

const submit = (
  tx: Tx,
  over: {
    name?: string;
    description?: string;
    status?: string;
    maker?: string;
    maker_url?: string;
  } = {},
) => tx`
  select submit_project(
    ${over.name ?? "Mapa de prueba"}, 'ejemplo.org/mapa', ${over.description ?? "Un mapa para probar."},
    'santa-fe', ' Rosario ', 'Reclamos', 'Vecinos'::project_type,
    ${over.status ?? "Activo"}::project_status, '{}'::text[], false, '', ' Ana@Example.org ',
    'autor'::submitter_role, 'Ana', ${over.maker ?? ""}, ${over.maker_url ?? ""}
  ) as id`;

describe("submit_project", () => {
  it("entra como pendiente, con quien lo sumó y sin verse en el sitio", () =>
    inTx(async (tx) => {
      const [{ id }] = await submit(tx);
      const [p] =
        await tx`select slug, review, place, url from projects where id = ${id}`;
      expect(p).toMatchObject({
        slug: "mapa-de-prueba",
        review: "pendiente",
        place: "Rosario",
        url: "https://ejemplo.org/mapa",
      });
      const [s] =
        await tx`select email::text, name, role from project_submissions where project_id = ${id}`;
      expect(s).toEqual({
        email: "ana@example.org",
        name: "Ana",
        role: "autor",
      });
      const visible = await tx`select 1 from public_projects where id = ${id}`;
      expect(visible).toHaveLength(0);
    }));

  it("guarda quién lo hace y su link; vacíos quedan en null", () =>
    inTx(async (tx) => {
      const [{ id: a }] = await submit(tx, {
        maker: " Ana Pérez ",
        maker_url: "linkedin.com/in/anaperez",
      });
      const [{ id: b }] = await submit(tx);
      const rows =
        await tx`select id, maker, maker_url from projects where id in (${a}, ${b})`;
      const by = Object.fromEntries(rows.map((r) => [r.id, r]));
      expect(by[a]).toMatchObject({
        maker: "Ana Pérez",
        maker_url: "https://linkedin.com/in/anaperez",
      });
      expect(by[b]).toMatchObject({ maker: null, maker_url: null });
    }));

  it("sin los parámetros nuevos (la llamada vieja de 14) sigue andando", () =>
    inTx(async (tx) => {
      const [{ id }] = await tx`
        select submit_project(
          'Viejo', 'ejemplo.org', 'Desc.', 'santa-fe', '', 'Reclamos', 'Vecinos'::project_type,
          'Activo'::project_status, '{}'::text[], false, '', 'a@b.org', 'autor'::submitter_role, null
        ) as id`;
      expect(id).toBeTruthy();
    }));

  it("rechaza un link de autor que no es http(s)", () =>
    inTx(async (tx) => {
      expect(
        await failure(tx, (sp) =>
          submit(sp, { maker_url: "javascript:alert(1)" }),
        ),
      ).toMatch(/http/);
    }));

  it("si el nombre se repite, el slug igual es único", () =>
    inTx(async (tx) => {
      const [{ id: a }] = await submit(tx);
      const [{ id: b }] = await submit(tx);
      const slugs =
        await tx`select slug from projects where id in (${a}, ${b}) order by slug`;
      expect(slugs[0].slug).toBe("mapa-de-prueba");
      expect(slugs[1].slug).toMatch(/^mapa-de-prueba-[0-9a-f]{6}$/);
    }));

  it("rechaza descripciones de más de 160 caracteres y el estado 'Sin revisar'", () =>
    inTx(async (tx) => {
      expect(
        await failure(tx, (sp) => submit(sp, { description: "x".repeat(161) })),
      ).toMatch(/160 caracteres/);
      expect(
        await failure(tx, (sp) => submit(sp, { status: "Sin revisar" })),
      ).toMatch(/Estado inválido/);
    }));
});

describe("moderate", () => {
  it("publicar lo muestra en el sitio y queda en el historial como 'publicar'", () =>
    inTx(async (tx) => {
      const id = await project(tx, "a-moderar", "pendiente");
      await tx`select moderate('project', ${id}::uuid, 'publicado', null, 'admin@example.org')`;
      expect(
        await tx`select 1 from public_projects where id = ${id}`,
      ).toHaveLength(1);
      const [log] =
        await tx`select action, actor::text from moderation_log where entity_id = ${id}`;
      expect(log).toEqual({ action: "publicar", actor: "admin@example.org" });
    }));

  it("rechazar pide un motivo y lo guarda", () =>
    inTx(async (tx) => {
      const id = await project(tx, "a-rechazar", "pendiente");
      expect(
        await failure(
          tx,
          (sp) =>
            sp`select moderate('project', ${id}::uuid, 'rechazado', '  ', 'admin@example.org')`,
        ),
      ).toMatch(/por qué/);
      await tx`select moderate('project', ${id}::uuid, 'rechazado', 'No es tecnología cívica', 'admin@example.org')`;
      const [p] =
        await tx`select review, reject_reason from projects where id = ${id}`;
      expect(p).toEqual({
        review: "rechazado",
        reject_reason: "No es tecnología cívica",
      });
    }));
});

describe("toggle_project_like", () => {
  it("prende y apaga el voto de un mismo votante", () =>
    inTx(async (tx) => {
      const id = await project(tx, "con-votos");
      const voter = "11111111-1111-4111-8111-111111111111";
      const [{ on }] =
        await tx`select toggle_project_like(${id}::uuid, ${voter}::uuid) as on`;
      expect(on).toBe(true);
      const [{ likes }] =
        await tx`select likes from public_projects where id = ${id}`;
      expect(likes).toBe(1);
      const [{ on: again }] =
        await tx`select toggle_project_like(${id}::uuid, ${voter}::uuid) as on`;
      expect(again).toBe(false);
    }));

  it("no deja votar un proyecto que no está publicado", () =>
    inTx(async (tx) => {
      const id = await project(tx, "sin-publicar", "pendiente");
      expect(
        await failure(
          tx,
          (sp) =>
            sp`select toggle_project_like(${id}::uuid, gen_random_uuid())`,
        ),
      ).toMatch(/no encontrado/);
    }));
});

describe("report_project", () => {
  it("guarda el aviso como pendiente, con el mail en minúsculas", () =>
    inTx(async (tx) => {
      await project(tx, "con-aviso");
      const [{ id }] =
        await tx`select report_project('con-aviso', 'link', ' Cambió el link ', ' Eve@Example.org ', true, 'en') as id`;
      const [r] =
        await tx`select message, email::text, state, is_member, lang from project_reports where id = ${id}`;
      expect(r).toEqual({
        message: "Cambió el link",
        email: "eve@example.org",
        state: "pendiente",
        is_member: true,
        lang: "en",
      });
    }));

  it("rechaza fichas que no existen o no están publicadas", () =>
    inTx(async (tx) => {
      await project(tx, "pendiente-sin-avisos", "pendiente");
      for (const slug of ["no-existe", "pendiente-sin-avisos"])
        expect(
          await failure(
            tx,
            (sp) =>
              sp`select report_project(${slug}, 'link', 'Cambió el link', null, false, 'es')`,
          ),
        ).toMatch(/no encontrado/);
    }));

  it("corta en 20 avisos pendientes por ficha", () =>
    inTx(async (tx) => {
      await project(tx, "muchos-avisos");
      for (let i = 0; i < 20; i++)
        await tx`select report_project('muchos-avisos', 'datos', ${"Aviso " + i}, null, false, 'es')`;
      expect(
        await failure(
          tx,
          (sp) =>
            sp`select report_project('muchos-avisos', 'datos', 'Uno más', null, false, 'es')`,
        ),
      ).toMatch(/Demasiados/);
    }));
});

describe("normalize_url (links de las fichas)", () => {
  const norm = async (tx: Tx, url: string | null) =>
    (await tx`select normalize_url(${url}) as u`)[0].u as string | null;

  it("completa https:// y deja como están los links con http o https", () =>
    inTx(async (tx) => {
      expect(await norm(tx, "  miproyecto.ar/mapa ")).toBe(
        "https://miproyecto.ar/mapa",
      );
      expect(await norm(tx, "http://viejo.gob.ar")).toBe("http://viejo.gob.ar");
      expect(await norm(tx, "HTTPS://Mayus.ar")).toBe("HTTPS://Mayus.ar");
      // Un puerto no es un protocolo.
      expect(await norm(tx, "miproyecto.ar:8080")).toBe(
        "https://miproyecto.ar:8080",
      );
    }));

  it("vacío queda en null", () =>
    inTx(async (tx) => {
      expect(await norm(tx, "   ")).toBeNull();
      expect(await norm(tx, null)).toBeNull();
    }));

  it("rechaza otros protocolos (javascript:, data:, mailto:)", () =>
    inTx(async (tx) => {
      for (const bad of [
        "javascript:alert(1)",
        "data:text/html,hola",
        "mailto:hola@example.org",
      ])
        expect(await failure(tx, (sp) => norm(sp, bad))).toMatch(/http/);
    }));
});
