import { getProjects, getProvinces } from "@/lib/data";
import { DATA_LICENSE, directoryRows } from "@/lib/directory-export";

/**
 * API pública: GET /api/proyectos (también /api/proyectos.json). En CSV: /api/proyectos.csv.
 * Filtro opcional: ?provincia=santa-fe
 */
export async function GET(request: Request) {
  const prov = new URL(request.url).searchParams.get("provincia");
  const [projects, provinces] = await Promise.all([
    getProjects(),
    getProvinces(),
  ]);
  return Response.json(directoryRows(projects, provinces, prov), {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "X-License": DATA_LICENSE,
    },
  });
}
