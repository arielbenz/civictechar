"use client";

import { useEffect, useState } from "react";
import { useI18n } from "./i18n-provider";

/**
 * El movimiento del hero: la ciudad que rota, el contorno de su provincia y "Recién sumado".
 *
 * - Pone el contorno en el mismo reloj que la ciudad. Son animaciones CSS separadas y cada una arranca
 *   cuando el navegador la pinta (el contorno, recién cuando la ventana llega a 1400 px), así que se
 *   desfasaban: decía "Córdoba." al lado de Santa Fe. Con el mismo startTime, los retrasos de cada
 *   contorno (globals.css) quedan alineados con el texto.
 * - Muestra el botón para pausarlo: se mueve solo y en loop, y WCAG 2.2.2 pide poder frenarlo. Con
 *   "reducir movimiento" no hay animación y el botón no se muestra.
 */
export function HeroSync() {
  const { t } = useI18n();
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const top = document.getElementById("top");
    const roll = top?.querySelector(".hero-roll > span")?.getAnimations()[0];
    if (!top || !roll) return;
    const sync = () => {
      if (roll.startTime === null) return;
      top
        .querySelectorAll(".hero-outline > div, .hero-outline path")
        .forEach((el) =>
          el.getAnimations().forEach((a) => (a.startTime = roll.startTime)),
        );
    };
    roll.ready.then(sync);
    // Al agrandar la ventana el contorno aparece (y arranca de cero): se vuelve a alinear.
    const wide = matchMedia("(min-width: 1400px)");
    const onChange = () => requestAnimationFrame(sync);
    wide.addEventListener("change", onChange);
    return () => wide.removeEventListener("change", onChange);
  }, []);

  // Pausar es frenar todas juntas (globals.css, .hero-paused): al seguir, siguen alineadas.
  useEffect(() => {
    document.getElementById("top")?.classList.toggle("hero-paused", paused);
  }, [paused]);

  return (
    <button
      type="button"
      onClick={() => setPaused(!paused)}
      aria-label={paused ? t.hero.play : t.hero.pause}
      title={paused ? t.hero.play : t.hero.pause}
      className="btn btn-quiet absolute right-0 bottom-[0.2em] size-10 min-h-10 px-0 motion-reduce:hidden"
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        {paused ? (
          <path d="M7 4.5v15l12-7.5z" />
        ) : (
          <path d="M7 4h3.5v16H7zM13.5 4H17v16h-3.5z" />
        )}
      </svg>
    </button>
  );
}
