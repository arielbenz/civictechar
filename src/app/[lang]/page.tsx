import type { Metadata } from "next";
import { Home } from "@/components/home";
import { getOgVersion } from "@/lib/data";
import { HTML_LANG, getDict, isLang } from "@/lib/i18n";
import { JsonLd, ORG_LD, SITE, SITE_NAME, pageMeta } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return pageMeta({
    lang,
    description: getDict(lang).meta.homeDescription,
    path: "/",
    ogVersion: await getOgVersion(),
  });
}

export default async function Page({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) return null;
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebSite",
              "@id": `${SITE}/#web`,
              name: SITE_NAME,
              url: SITE,
              // El mismo @id en / y en /en: es un solo sitio, en los dos idiomas.
              inLanguage: [HTML_LANG.es, HTML_LANG.en],
              publisher: { "@id": ORG_LD["@id"] },
            },
            ORG_LD,
          ],
        }}
      />
      <Home lang={lang} />
    </>
  );
}
