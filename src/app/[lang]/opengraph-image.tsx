import { getProjects } from "@/lib/data";
import { LANGS, getDict, isLang } from "@/lib/i18n";
import { OG_SIZE, homeOgImage } from "@/lib/og";

/**
 * La imagen principal en el idioma de la página: /en/opengraph-image (y /es/opengraph-image, que es la
 * misma que /opengraph-image). La elige `ogImageUrl` según el idioma.
 */
export const alt = getDict("en").og.homeAlt;
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  return homeOgImage(getDict(isLang(lang) ? lang : "es"), await getProjects());
}
