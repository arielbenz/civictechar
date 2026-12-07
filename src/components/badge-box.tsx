import { BADGE_SIZE, BADGE_TEXT, badgeSnippets } from "@/lib/badge";
import { getDict, type Lang } from "@/lib/i18n";
import { SITE } from "@/lib/seo";
import { CopyButton } from "./copy-button";

/** En la ficha: la insignia "Estamos en civictech.ar" con el código para copiar. */
export function BadgeBox({ lang, slug }: { lang: Lang; slug: string }) {
  const b = getDict(lang).project.badge;
  const s = badgeSnippets(SITE, lang, slug);
  return (
    <details className="group mt-4 rounded-3xl border border-line p-6">
      <summary className="cursor-pointer list-none font-semibold [&::-webkit-details-marker]:hidden">
        {b.title}{" "}
        <span className="inline-block text-muted transition-transform group-open:rotate-90">
          ›
        </span>
      </summary>
      {/* El link del mail de "ya está publicado" apunta acá (#insignia): al estar adentro del
          desplegable, el navegador lo abre solo. */}
      <p
        id="insignia"
        className="mt-2 scroll-mt-40 text-[15px] leading-[1.55] text-muted"
      >
        {b.text}
      </p>
      {/* eslint-disable-next-line @next/next/no-img-element -- es la misma imagen que van a pegar */}
      <img
        src={`/insignia.svg?lang=${lang}`}
        alt={BADGE_TEXT[lang]}
        width={BADGE_SIZE.width}
        height={BADGE_SIZE.height}
        className="mt-4"
      />
      <pre className="mt-4 overflow-x-auto rounded-xl bg-soft p-3 text-xs leading-normal break-all whitespace-pre-wrap">
        <code>{s.html}</code>
      </pre>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={s.html} label={b.html} className="btn-sm mt-3" />
        <CopyButton
          text={s.markdown}
          label={b.markdown}
          className="btn-sm mt-3"
        />
      </div>
      <p className="mt-3 mb-0 text-[13px] text-muted">{b.dark}</p>
    </details>
  );
}
