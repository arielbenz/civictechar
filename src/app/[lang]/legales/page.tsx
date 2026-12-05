import type { Metadata } from "next";
import { Kicker } from "@/components/brand";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getOgVersion } from "@/lib/data";
import { getDict, isLang } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { LegalEn } from "./legal-en";
import { LegalEs } from "./legal-es";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/legales">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  return pageMeta({
    lang,
    title: t.meta.legalesTitle,
    description: t.meta.legalesDescription,
    path: "/legales",
    ogVersion: await getOgVersion(),
  });
}

// El texto está en legal-es.tsx (la versión que vale) y legal-en.tsx (traducción): si cambia uno, cambiar el otro.

export default async function Page({ params }: PageProps<"/[lang]/legales">) {
  const { lang } = await params;
  if (!isLang(lang)) return null;
  const l = getDict(lang).legal;
  return (
    <div className="min-h-screen bg-surface text-ink">
      <SiteHeader lang={lang} />
      <main id="contenido" className="mx-auto max-w-310 px-8 pt-26 pb-32">
        <Kicker>{l.kicker}</Kicker>
        <h1 className="max-w-[16ch] font-display text-[clamp(40px,6vw,60px)] leading-[0.98] font-bold tracking-[-0.04em]">
          {l.title}
        </h1>
        <p className="mt-6 max-w-[58ch] text-[19px] leading-[1.65] text-muted">
          {l.intro}
        </p>
        <p className="mt-4 text-[15px] text-muted">{l.updated}</p>

        {l.translationNote && (
          <p
            role="note"
            className="mt-6 max-w-[64ch] rounded-2xl bg-soft px-5 py-4 text-[15px] leading-[1.6] text-body"
          >
            {l.translationNote}
          </p>
        )}

        <div className="legal mt-20 flex flex-col items-stretch gap-24 min-[900px]:flex-row min-[900px]:items-start">
          <nav
            aria-label={l.onThisPage}
            className="flex w-full flex-none flex-col gap-1 text-[15px] min-[900px]:sticky min-[900px]:top-8 min-[900px]:w-55"
          >
            <span className="mb-2 text-[13px] font-semibold text-muted">
              {l.onThisPage}
            </span>
            {[
              ["#privacidad", l.privacy],
              ["#cookies", l.cookies],
              ["#terminos", l.terms],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="rounded-xl bg-soft px-3.5 py-2.5 font-medium no-underline"
              >
                {label}
              </a>
            ))}
          </nav>
          <div className="min-w-0 flex-[1_1_640px]">
            {lang === "en" ? <LegalEn /> : <LegalEs />}
          </div>
        </div>
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
