"use client";

import { useEffect } from "react";

/**
 * Pone el contorno de la provincia del hero en el mismo reloj que la ciudad que rota. Son animaciones
 * CSS separadas y cada una arranca cuando el navegador la pinta (el contorno, recién cuando la ventana
 * llega a 1024 px), así que se desfasaban: decía "Córdoba." al lado de Santa Fe. Con el mismo
 * startTime, los retrasos de cada contorno (globals.css) quedan alineados con el texto.
 * (El contorno se ve desde lg, 1024 px; antes recién desde 1400 y la mitad derecha del hero quedaba vacía.)
 *
 * Para frenarlo no hay botón (decisión de diseño, ver DESIGN.md): se frena con el mouse encima o el
 * foco adentro (.hero-head en globals.css) y no se mueve con "reducir movimiento".
 */
export function HeroSync() {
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
    const wide = matchMedia("(min-width: 1024px)");
    const onChange = () => requestAnimationFrame(sync);
    wide.addEventListener("change", onChange);
    return () => wide.removeEventListener("change", onChange);
  }, []);
  return null;
}
