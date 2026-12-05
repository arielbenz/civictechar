import type { Metadata } from "next";
import { Kicker } from "@/components/brand";
import { NewsletterForm } from "@/components/newsletter-form";
import { Problemas } from "@/components/problemas";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getOgVersion, getProblems, getProvinces } from "@/lib/data";
import { DEMO } from "@/lib/db";
import { PROBLEMAS_ABIERTO } from "@/lib/flags";
import { getDict, i18n, isLang } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/problemas">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  return {
    ...pageMeta({
      lang,
      title: t.meta.problemasTitle,
      description: PROBLEMAS_ABIERTO
        ? t.meta.problemasDescription
        : t.meta.problemasSoonDescription,
      path: "/problemas",
      ogVersion: await getOgVersion(),
    }),
    // Mientras la sección no abre, la página "Próximamente" no se indexa.
    ...(!PROBLEMAS_ABIERTO && { robots: { index: false, follow: true } }),
  };
}

export default async function Page({ params }: PageProps<"/[lang]/problemas">) {
  const { lang } = await params;
  if (!isLang(lang)) return null;
  const { t } = i18n(lang);
  const [problems, provinces] = PROBLEMAS_ABIERTO
    ? await Promise.all([getProblems(), getProvinces()])
    : [[], []];
  return (
    <div className="min-h-screen bg-surface text-ink">
      <SiteHeader lang={lang} active="problemas" />
      <main id="contenido" className="mx-auto max-w-310 px-8 pt-26 pb-32">
        <Kicker>{t.problemas.kicker}</Kicker>
        <h1 className="max-w-[16ch] font-display text-[clamp(40px,6vw,60px)] leading-[0.98] font-bold tracking-[-0.04em]">
          {t.problemas.title}
        </h1>
        <p className="mt-6 max-w-[58ch] text-[19px] leading-[1.65] text-muted">
          {t.problemas.intro}
        </p>
        {PROBLEMAS_ABIERTO ? (
          <>
            {DEMO && (
              <p className="mt-4 text-[13px] text-muted">{t.problemas.demo}</p>
            )}
            <Problemas problems={problems} provinces={provinces} />
          </>
        ) : (
          <section className="mt-16 flex flex-wrap items-center justify-between gap-x-16 gap-y-8 rounded-4xl bg-soft px-[clamp(24px,4vw,56px)] py-12">
            <div className="max-w-[40ch]">
              <p className="mb-4 inline-flex rounded-full bg-accent px-3 py-1 text-[13px] font-semibold text-on-accent">
                {t.problemas.soonBadge}
              </p>
              <p className="text-[19px] leading-[1.6]">
                {t.problemas.soonText}
              </p>
            </div>
            <NewsletterForm />
          </section>
        )}
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
