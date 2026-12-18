import { getProjects, getProvinces } from "@/lib/data";
import {
  filterQuery,
  matchesFilter,
  readDirectoryFilter,
} from "@/lib/directory-export";
import { feedXml } from "@/lib/feed";
import { descOf } from "@/lib/i18n";
import { whereOf } from "@/lib/project";
import { SITE } from "@/lib/site";

/**
 * /feed.xml (castellano) y /feed.xml?lang=en: RSS con los últimos proyectos publicados,
 * para quien prefiera seguirlos así antes que por el newsletter. Acepta los mismos filtros que
 * /api/proyectos (?provincia=, ?tema=, ?estado=), para seguir un solo tema o una sola provincia.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const lang = url.searchParams.get("lang") === "en" ? "en" : "es";
  const filter = readDirectoryFilter(url);
  const [projects, provinces] = await Promise.all([
    getProjects(),
    getProvinces(),
  ]);
  const items = projects
    .filter((p) => p.published_at && matchesFilter(p, filter))
    .map((p) => {
      const prov = provinces.find((x) => x.id === p.province_id)?.name;
      return {
        slug: p.slug,
        name: p.name,
        where: whereOf(p, prov, lang === "en" ? "Argentina" : "la Argentina"),
        description: descOf(lang, p).text,
        published_at: p.published_at!,
      };
    });
  return new Response(feedXml(items, lang, SITE, filterQuery(filter)), {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
