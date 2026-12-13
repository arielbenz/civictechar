"use client";

import { useState } from "react";
import { logoSite } from "@/lib/logo";
import type { Project } from "@/lib/types";

/** Iniciales del proyecto: "Cota Cero" → CC, "Maitén" → M. */
function initials(name: string) {
  const words = name
    .replace(/[^\p{L}\p{N}\s]/gu, "")
    .split(/\s+/)
    .filter((w) => w.length > 2 || /\p{Lu}/u.test(w[0] ?? ""));
  return (
    words
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase() || name.slice(0, 1).toUpperCase()
  );
}

/**
 * Logo del proyecto (el suyo o el favicon de su sitio, vía /api/logo). Si no
 * hay logo, las iniciales sobre fondo oscuro. "sm" para listas chicas, "md" para las tarjetas,
 * "lg" para la ficha.
 */
/**
 * Los logos que ya fallaron (404 o error): no se vuelven a pedir mientras la página esté abierta. Antes
 * cada vez que la lista se rearmaba (un filtro, otra página) se pedían de nuevo y ensuciaban la consola.
 */
const missing = new Set<string>();

export function ProjectMark({
  p,
  size = "md",
}: {
  p: Pick<Project, "slug" | "name" | "logo_url" | "url">;
  size?: "sm" | "md" | "lg";
}) {
  // Arranca con las iniciales; si el logo carga, lo muestra en un fondo blanco.
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(() => missing.has(p.slug));
  const lg = size === "lg";
  const sm = size === "sm";
  const check = (img: HTMLImageElement | null) => {
    // La imagen puede terminar de cargar antes de que React escuche onLoad.
    if (img?.complete && img.naturalWidth > 0) setLoaded(true);
  };
  return (
    <span
      className={`relative grid flex-none place-items-center font-display font-bold ${
        lg
          ? "size-20 rounded-3xl text-3xl"
          : sm
            ? "size-8.5 rounded-[10px] text-[13px]"
            : "size-14 rounded-2xl text-xl"
      } ${loaded ? "border border-line bg-white" : "bg-soft text-ink"}`}
    >
      {!loaded && <span aria-hidden="true">{initials(p.name)}</span>}
      {logoSite(p) && !failed && (
        // eslint-disable-next-line @next/next/no-img-element -- favicon chico servido por nuestra API
        <img
          ref={check}
          src={`/api/logo/${p.slug}`}
          alt=""
          width={lg ? 48 : sm ? 20 : 32}
          height={lg ? 48 : sm ? 20 : 32}
          loading={lg ? "eager" : "lazy"}
          onLoad={(e) => e.currentTarget.naturalWidth > 0 && setLoaded(true)}
          onError={() => {
            missing.add(p.slug);
            setFailed(true);
          }}
          className={`${lg ? "size-12 rounded-lg" : sm ? "size-5 rounded" : "size-8 rounded-md"} object-contain ${loaded ? "" : "absolute opacity-0"}`}
        />
      )}
    </span>
  );
}
