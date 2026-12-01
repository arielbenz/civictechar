import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { DEMO, db } from "@/lib/db";
import { type Dict, getDict, isLang, lp } from "@/lib/i18n";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/newsletter/baja">): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: getDict(isLang(lang) ? lang : "es").meta.bajaTitle,
    robots: { index: false },
  };
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function Unsubscribe({
  searchParams,
  t,
}: {
  searchParams: Promise<{ token?: string }>;
  t: Dict["baja"];
}) {
  const { token = "" } = await searchParams;
  let ok = DEMO;
  if (!DEMO && UUID_RE.test(token)) {
    const [row] =
      await db()`select unsubscribe_newsletter(${token}::uuid) as ok`;
    ok = row.ok;
  }
  return ok ? (
    <>
      <h1 className="font-display text-5xl font-bold tracking-[-0.035em]">
        {t.okTitle}
      </h1>
      <p className="mt-4 text-lg text-muted">{t.okText}</p>
    </>
  ) : (
    <>
      <h1 className="font-display text-5xl font-bold tracking-[-0.035em]">
        {t.badTitle}
      </h1>
      <p className="mt-4 text-lg text-muted">{t.badText}</p>
    </>
  );
}

export default async function Page(
  props: PageProps<"/[lang]/newsletter/baja">,
) {
  const { lang } = await props.params;
  if (!isLang(lang)) return null;
  const t = getDict(lang);
  return (
    <div className="min-h-screen bg-surface text-ink">
      <SiteHeader lang={lang} />
      <main id="contenido" className="mx-auto max-w-180 px-8 pt-27.5 pb-35">
        <Suspense fallback={<p className="text-muted">{t.baja.processing}</p>}>
          <Unsubscribe
            t={t.baja}
            searchParams={props.searchParams as Promise<{ token?: string }>}
          />
        </Suspense>
        <Link href={lp(lang, "/")} className="btn btn-primary btn-lg mt-10">
          {t.common.backToMap}
        </Link>
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
