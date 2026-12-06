import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { unsubscribeNewsletter } from "@/app/actions";
import { type Dict, type Lang, getDict, isLang, lp } from "@/lib/i18n";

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

/**
 * Abrir el link no da de baja: hay que apretar el botón. Algunos servicios de mail abren solos
 * los links de cada mail que llega para revisarlos, y daban de baja a la persona sin que lo pidiera.
 */
async function Unsubscribe({
  searchParams,
  lang,
  t,
}: {
  searchParams: Promise<{ token?: string; estado?: string }>;
  lang: Lang;
  t: Dict["baja"];
}) {
  const { token = "", estado } = await searchParams;
  if (estado === "ok")
    return (
      <>
        <h1 className="font-display text-5xl font-bold tracking-[-0.035em]">
          {t.okTitle}
        </h1>
        <p className="mt-4 text-lg text-muted">{t.okText}</p>
      </>
    );
  if (estado === "error" || !UUID_RE.test(token))
    return (
      <>
        <h1 className="font-display text-5xl font-bold tracking-[-0.035em]">
          {t.badTitle}
        </h1>
        <p className="mt-4 text-lg text-muted">{t.badText}</p>
      </>
    );
  return (
    <form action={unsubscribeNewsletter}>
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="lang" value={lang} />
      <h1 className="font-display text-5xl font-bold tracking-[-0.035em]">
        {t.confirmTitle}
      </h1>
      <p className="mt-4 text-lg text-muted">{t.confirmText}</p>
      <button type="submit" className="btn btn-primary btn-lg mt-8">
        {t.confirmButton}
      </button>
    </form>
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
            lang={lang}
            searchParams={
              props.searchParams as Promise<{ token?: string; estado?: string }>
            }
          />
        </Suspense>
        <Link href={lp(lang, "/")} className="btn btn-ghost btn-lg mt-10">
          {t.common.backToMap}
        </Link>
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
