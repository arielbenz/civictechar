import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SumarForm } from "@/components/sumar-form";
import { getOgVersion, getProvinces } from "@/lib/data";
import { getDict, isLang } from "@/lib/i18n";
import { JsonLd, breadcrumbLd, pageMeta } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/sumar">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  return pageMeta({
    lang,
    title: t.meta.sumarTitle,
    description: t.meta.sumarDescription,
    path: "/sumar",
    ogVersion: await getOgVersion(),
  });
}

export default async function Page({ params }: PageProps<"/[lang]/sumar">) {
  const { lang } = await params;
  if (!isLang(lang)) return null;
  const provinces = await getProvinces();
  const t = getDict(lang);
  return (
    <div className="min-h-screen bg-surface text-ink">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          ...breadcrumbLd(lang, t.meta.sumarTitle, "/sumar"),
        }}
      />
      <SiteHeader lang={lang} active="sumar" />
      <SumarForm provinces={provinces} />
      <SiteFooter lang={lang} />
    </div>
  );
}
