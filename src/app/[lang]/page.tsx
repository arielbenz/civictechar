import type { Metadata } from "next";
import { Home } from "@/components/home";
import { getOgVersion, getProjects } from "@/lib/data";
import { HTML_LANG, getDict, isLang } from "@/lib/i18n";
import {
  JsonLd,
  ORG_LD,
  SITE,
  SITE_NAME,
  datasetLd,
  pageMeta,
} from "@/lib/seo";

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
  const projects = await getProjects();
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
              inLanguage: HTML_LANG[lang],
              publisher: { "@id": ORG_LD["@id"] },
            },
            ORG_LD,
            datasetLd(projects),
          ],
        }}
      />
      <Home lang={lang} />
    </>
  );
}
