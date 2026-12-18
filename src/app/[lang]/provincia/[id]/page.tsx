import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Home } from "@/components/home";
import { getProjects, getProvinces } from "@/lib/data";
import { HTML_LANG, getDict, isLang, lp } from "@/lib/i18n";
import { enMarcha } from "@/lib/desafio";
import { inProvince } from "@/lib/types";
import { JsonLd, SITE, pageMeta, provinceOgImage } from "@/lib/seo";
import { provinceDescription, provinceTitle } from "@/lib/seo-text";

// Igual que en proyecto/[slug]: `params` fuera de <Suspense> para que una provincia inexistente devuelva 404.
export const instant = false;

export async function generateStaticParams() {
  const provinces = await getProvinces();
  return provinces.map((p) => ({ id: p.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/provincia/[id]">): Promise<Metadata> {
  const { id, lang } = await params;
  if (!isLang(lang)) return {};
  const [provinces, projects] = await Promise.all([
    getProvinces(),
    getProjects(),
  ]);
  const prov = provinces.find((p) => p.id === id);
  if (!prov) return {};
  const inProv = projects.filter((p) => inProvince(p, id));
  const n = inProv.length;
  // Primero los que siguen andando y tienen descripción: son los que conviene nombrar.
  const names = [...inProv]
    .sort(
      (a, b) =>
        Number(b.status === "Activo") - Number(a.status === "Activo") ||
        Number(!!b.description) - Number(!!a.description),
    )
    .map((p) => p.name);
  const title = provinceTitle(lang, prov.name, n);
  const description = provinceDescription(lang, prov.name, names);
  const meta = pageMeta({
    lang,
    title,
    description,
    path: `/provincia/${id}`,
    ownImage: true,
  });
  // La imagen de opengraph-image.tsx, con `?v=` según los números que dibuja (ver provinceOgImage).
  const image = provinceOgImage(
    lang,
    id,
    { total: n, running: inProv.filter((p) => enMarcha(p.status)).length },
    getDict(lang).og.provAlt(prov.name),
  );
  return {
    ...meta,
    openGraph: { ...meta.openGraph, images: [image] },
    twitter: { card: "summary_large_image", images: [image] },
    // Sin proyectos la página es casi vacía: no se indexa hasta que se publique el primero (sale sola del noindex).
    ...(n === 0 && { robots: { index: false, follow: true } }),
  };
}

export default async function Page({
  params,
}: PageProps<"/[lang]/provincia/[id]">) {
  const { id, lang } = await params;
  if (!isLang(lang)) notFound();
  const t = getDict(lang);
  const [provinces, projects] = await Promise.all([
    getProvinces(),
    getProjects(),
  ]);
  const prov = provinces.find((p) => p.id === id);
  if (!prov) notFound();
  const url = `${SITE}${lp(lang, `/provincia/${id}`)}`;
  const here = projects.filter((p) => inProvince(p, id));
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: "civictech.ar",
                  item: `${SITE}${lp(lang, "/")}`,
                },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: prov.name,
                  item: url,
                },
              ],
            },
            {
              "@type": "CollectionPage",
              "@id": url,
              url,
              name: t.meta.provTitle(prov.name),
              inLanguage: HTML_LANG[lang],
              isPartOf: { "@id": `${SITE}/#web` },
              about: {
                "@type": "AdministrativeArea",
                name: prov.name,
                containedInPlace: { "@type": "Country", name: "Argentina" },
              },
              mainEntity: {
                "@type": "ItemList",
                numberOfItems: here.length,
                itemListElement: here.map((p, i) => ({
                  "@type": "ListItem",
                  position: i + 1,
                  name: p.name,
                  // La ficha propia, como en los temas: el sitio del proyecto puede faltar o cambiar.
                  url: `${SITE}${lp(lang, `/proyecto/${p.slug}`)}`,
                })),
              },
            },
          ],
        }}
      />
      <Home lang={lang} initialProvince={id} />
    </>
  );
}
