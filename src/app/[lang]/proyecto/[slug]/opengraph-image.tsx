import { notFound } from "next/navigation";
import { getProjects } from "@/lib/data";
import { OG_SIZE, ogImage } from "@/lib/og";
import { placePoint } from "@/lib/cities";
import { descOf, estadoLabel, getDict, isLang, tipoLabel } from "@/lib/i18n";
import { ESTADOS } from "@/lib/types";
import { clip, loadProject, whereOf } from "@/lib/project";

export const alt =
  "Ficha del proyecto en el mapa de la tecnología cívica argentina";
export const size = OG_SIZE;
export const contentType = "image/png";

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string; lang: string }>;
}) {
  const { slug, lang: raw } = await params;
  const lang = isLang(raw) ? raw : "es";
  const t = getDict(lang);
  const data = await loadProject(slug);
  if (!data) notFound();
  const { p, prov } = data;
  const country = t.common.theArgentina;
  const where =
    p.is_national && !prov
      ? t.project.wholeCountry
      : whereOf(p, prov?.name, country);
  // Solo lo que se puede comprobar: el estado (si ya se revisó), datos abiertos y código abierto.
  const chips = [
    ...(p.status !== "Sin revisar"
      ? [{ label: estadoLabel(lang, p.status), color: ESTADOS[p.status] }]
      : []),
    ...(p.open_data ? [{ label: t.common.openData, color: "#8fb0ff" }] : []),
    ...(p.repo_url ? [{ label: t.common.openSource, color: "#8fb0ff" }] : []),
  ];
  return ogImage({
    kicker: [p.tipo && tipoLabel(lang, p.tipo), where]
      .filter(Boolean)
      .join(" · "),
    title: p.name,
    subtitle: p.description
      ? clip(descOf(lang, p).text!, 110)
      : t.og.projectFallback(whereOf(p, prov?.name, country)),
    counts: {},
    highlight: p.is_national ? "all" : (p.province_id ?? undefined),
    // Con provincia: su silueta grande y el punto de la ciudad. Nacional o CABA (que en el mapa
    // es un punto): el país entero, con la provincia marcada.
    zoom:
      !p.is_national && p.province_id && p.province_id !== "caba"
        ? { province: p.province_id, dot: placePoint(p) }
        : undefined,
    chips,
  });
}
