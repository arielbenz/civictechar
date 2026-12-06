import "server-only";
import { getProvinces } from "@/lib/data";
import { db } from "@/lib/db";
import type { IssueProject } from "@/lib/newsletter";
import { whereOf } from "@/lib/project";
import type { Project } from "@/lib/types";

type Featured = IssueProject &
  Pick<Project, "id" | "province_id" | "place" | "is_national">;

/** El proyecto del mes en curso, con el lugar ya escrito en los dos idiomas. */
export async function loadFeatured(month: string) {
  const [p] = await db()<Featured[]>`
    select id, slug, name, description, description_en, url, maker, help_wanted,
           province_id, place, is_national
    from projects where featured_month = ${month}::date and review = 'publicado'`;
  if (!p) return null;
  const provName = (await getProvinces()).find(
    (x) => x.id === p.province_id,
  )?.name;
  const where = {
    es: whereOf(p as Project, provName, "la Argentina"),
    en: whereOf(p as Project, provName, "Argentina"),
  };
  return { project: { ...p, help_wanted: p.help_wanted ?? [] }, where };
}
