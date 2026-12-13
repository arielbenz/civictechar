"use client";

import { useEffect, useState } from "react";
import { openFixForm } from "./fix-form";
import { useI18n } from "./i18n-provider";
import { LikeButton } from "./like-button";
import { ShareButton } from "./share-province";

/** "¿Sigue activo? Avisanos": abre "¿Algo cambió?" con "Sigue activo o tiene novedades" elegido. */
export function StillRunningButton() {
  const { t } = useI18n();
  return (
    <button
      type="button"
      onClick={() => openFixForm("novedades")}
      className="cursor-pointer border-0 bg-transparent p-0 font-semibold text-ink underline decoration-line underline-offset-4"
    >
      {t.project.stillRunning}
    </button>
  );
}

/**
 * En el celular, cuando los botones de la ficha quedan arriba de la pantalla, aparece una barra
 * fija abajo con lo mismo: visitar, "Me sirvió" y compartir. `watch` es el id de esos botones.
 */
export function ActionBar({
  watch,
  id,
  likes,
  url,
  muted,
  share,
}: {
  watch: string;
  id: string;
  likes: number;
  url: string | null;
  /** El proyecto no está andando: "Visitar" va como botón secundario, igual que arriba. */
  muted: boolean;
  share: { url: string; title: string; text: string; label: string };
}) {
  const { t } = useI18n();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const el = document.getElementById(watch);
    if (!el) return;
    const io = new IntersectionObserver(([e]) =>
      // Solo cuando los botones quedaron arriba: si todavía no llegaste, no hace falta.
      setShow(!e.isIntersecting && e.boundingClientRect.top < 0),
    );
    io.observe(el);
    return () => io.disconnect();
  }, [watch]);

  return (
    <div
      role="region"
      aria-label={t.project.actionsLabel}
      // inert mientras está escondida: que el teclado y el lector de pantalla no la encuentren.
      inert={!show}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur transition-transform duration-200 sm:hidden ${
        show ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <div className="flex items-center gap-2">
        {url && (
          <a
            href={url}
            className={`btn ${muted ? "btn-outline" : "btn-primary"} btn-sm arrow-link flex-1 justify-center`}
          >
            {t.project.visitShort}{" "}
            <span className="arrow arrow-out" aria-hidden="true">
              ↗
            </span>
          </a>
        )}
        <LikeButton id={id} likes={likes} size="sm" />
        <ShareButton
          url={share.url}
          title={share.title}
          text={share.text}
          label={share.label}
          buttonClass="btn btn-quiet btn-sm"
          iconOnly
        />
      </div>
    </div>
  );
}
