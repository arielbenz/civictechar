import { getProjects, getProvinces } from "@/lib/data";

/**
 * API pública: GET /api/proyectos (también /api/proyectos.json)
 * Filtro opcional: ?provincia=santa-fe
 */
export async function GET(request: Request) {
  const prov = new URL(request.url).searchParams.get("provincia");
  const [projects, provinces] = await Promise.all([
    getProjects(),
    getProvinces(),
  ]);
  const name = (id: string | null) =>
    id ? (provinces.find((p) => p.id === id)?.name ?? id) : null;
  const rows = projects
    .filter((p) => !prov || p.province_id === prov)
    .map((p) => ({
      nombre: p.name,
      slug: p.slug,
      provincia: name(p.province_id),
      provincia_id: p.province_id,
      lugar: p.place,
      alcance_nacional: p.is_national,
      quien: p.tipo,
      hecho_por: p.maker,
      tema: p.tema,
      descripcion: p.description,
      descripcion_en: p.description_en,
      estado: p.status,
      revisado: p.reviewed_on,
      url: p.url,
      repositorio: p.repo_url,
      datos_abiertos: p.open_data,
      buscan_ayuda: p.help_wanted,
    }));
  return Response.json(rows, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "X-License": "CC BY-NC-SA 4.0 - citar civictech.ar",
    },
  });
}
