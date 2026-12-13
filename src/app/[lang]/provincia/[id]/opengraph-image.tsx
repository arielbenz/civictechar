import { notFound } from "next/navigation";
import { getProjects, getProvinces } from "@/lib/data";
import { DESAFIO_META, enMarcha } from "@/lib/desafio";
import { OG_SIZE, ogImage } from "@/lib/og";
import { getDict, isLang } from "@/lib/i18n";
import { ESTADOS, inProvince } from "@/lib/types";

export const alt = "Mapa de la Argentina con la provincia resaltada";
export const size = OG_SIZE;
export const contentType = "image/png";

export async function generateStaticParams() {
  const provinces = await getProvinces();
  return provinces.map((p) => ({ id: p.id }));
}

/** Los colores de estado del sitio: verde si llegó a la meta, ámbar si le faltan. */
const DONE = ESTADOS.Activo;
const MISSING = ESTADOS.Pausado;

/**
 * La imagen de una provincia, para compartir su página o descargarla (municipios, medios locales):
 * cuántos proyectos tiene, cuántos están en marcha y cómo va en el desafío de las provincias. La página
 * la pide con `?v=` según esos números (provinceOgImage), así las redes no muestran una vieja.
 */
export default async function Image({
  params,
}: {
  params: Promise<{ id: string; lang: string }>;
}) {
  const { id, lang } = await params;
  const t = getDict(isLang(lang) ? lang : "es");
  const [provinces, projects] = await Promise.all([
    getProvinces(),
    getProjects(),
  ]);
  const prov = provinces.find((p) => p.id === id);
  if (!prov) notFound();
  const here = projects.filter((p) => inProvince(p, id));
  const running = here.filter((p) => enMarcha(p.status)).length;
  const missing = Math.max(0, DESAFIO_META - running);
  return ogImage({
    title: t.og.provTitle,
    accent: t.og.provAccent(prov.name),
    // Con proyectos, las cifras y el desafío ya cuentan la historia: sin subtítulo, entran los nombres
    // largos (Santiago del Estero, Tierra del Fuego). Sin proyectos, el subtítulo invita a sumar el primero.
    subtitle: here.length ? undefined : t.og.provSubtitle(0),
    counts: {},
    highlight: id,
    // Sin proyectos alcanza con el subtítulo, que invita a sumar el primero.
    ...(here.length > 0 && {
      stats: [
        { value: here.length, label: t.og.provProjects(here.length) },
        { value: running, label: t.og.provRunning },
      ],
      chips: [
        missing === 0
          ? { label: t.og.provGoalDone, color: DONE }
          : { label: t.og.provGoalMissing(missing), color: MISSING },
      ],
    }),
  });
}
