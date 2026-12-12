"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "./i18n-provider";
import { SITE } from "@/lib/site";

/** Compartir la página de una provincia (con su tarjeta de Open Graph). */
export function ShareProvince({
  id,
  name,
  count,
  className = "",
  iconOnly = false,
}: {
  id: string;
  name: string;
  count: number;
  className?: string;
  /** Solo el ícono (el nombre queda en aria-label): para pantallas angostas. */
  iconOnly?: boolean;
}) {
  const { t, href } = useI18n();
  return (
    <ShareButton
      url={`${SITE}${href(`/provincia/${id}`)}`}
      title={t.share.title(name)}
      text={t.share.text(name, count)}
      label={t.share.menuLabel(name)}
      className={className}
      iconOnly={iconOnly}
      buttonClass={iconOnly ? "btn btn-quiet size-12 px-0" : undefined}
    />
  );
}

/**
 * Botón de compartir. En el celular abre el menú de compartir del sistema; en la compu, un menú
 * con copiar link, WhatsApp y X. `below` abre el menú hacia abajo (si arriba no hay lugar).
 */
export function ShareButton({
  url,
  title,
  text,
  label,
  className = "",
  below = false,
  iconOnly = false,
  buttonClass = "btn btn-quiet btn-lg",
}: {
  url: string;
  title: string;
  text: string;
  label: string;
  className?: string;
  below?: boolean;
  /** Solo el ícono (el nombre sigue en aria-label), con el menú alineado a la derecha: para la barra del celular. */
  iconOnly?: boolean;
  buttonClass?: string;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  // Cerrar con Escape o con un clic afuera.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onClick = (e: MouseEvent) =>
      box.current && !box.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  const share = async () => {
    // El menú nativo solo en pantallas táctiles: en la compu queda mejor el nuestro.
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title, text, url });
      } catch {
        // La persona cerró el menú: no pasa nada.
      }
      return;
    }
    setOpen((o) => !o);
  };

  const copy = () =>
    navigator.clipboard.writeText(url).then(
      () => {
        setCopied(true);
        setTimeout(() => {
          setCopied(false);
          setOpen(false);
        }, 1400);
      },
      () => {},
    );

  const item =
    "flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-xl border-0 bg-transparent px-3 text-left text-[15px] font-medium text-ink no-underline hover:bg-soft";

  return (
    <div ref={box} className={`relative ${className}`}>
      <button
        type="button"
        onClick={share}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={label}
        className={buttonClass}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" />
        </svg>
        {!iconOnly && t.share.button}
      </button>
      {open && (
        <div
          role="menu"
          className={`share-menu absolute ${below ? "top-[calc(100%+8px)]" : "bottom-[calc(100%+8px)]"} ${iconOnly ? "right-0" : "left-0"} z-20 w-60 rounded-2xl border border-line bg-surface p-1.5 shadow-[0_20px_40px_-20px_rgba(17,24,39,.45)]`}
        >
          <button type="button" role="menuitem" onClick={copy} className={item}>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1" />
            </svg>
            <span role="status">{copied ? t.share.copied : t.share.copy}</span>
          </button>
          <a
            role="menuitem"
            href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className={item}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 20l1.3-3.9A8 8 0 1 1 8 19.5L4 20z" />
            </svg>
            {t.share.whatsapp}
          </a>
          <a
            role="menuitem"
            href={`https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`}
            target="_blank"
            rel="noopener noreferrer"
            className={item}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.3L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5z" />
            </svg>
            {t.share.x}
          </a>
        </div>
      )}
    </div>
  );
}
