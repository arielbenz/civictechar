"use client";

import { useEffect, useRef } from "react";

/**
 * Menú del encabezado en el celular. Es un <details> (abre y cierra sin JavaScript); esto solo
 * agrega que se cierre con Escape, con un toque afuera o al elegir un link.
 */
export function MobileMenu({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const close = () => ref.current && (ref.current.open = false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    const onDown = (e: PointerEvent) =>
      ref.current?.open && !ref.current.contains(e.target as Node) && close();
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, []);

  return (
    <details
      ref={ref}
      className="group relative md:hidden"
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("a") && ref.current)
          ref.current.open = false;
      }}
    >
      <summary
        aria-label={label}
        title={label}
        className="grid size-10 cursor-pointer list-none place-items-center rounded-full border border-line text-ink [&::-webkit-details-marker]:hidden"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path className="group-open:hidden" d="M4 7h16M4 12h16M4 17h16" />
          <path className="hidden group-open:block" d="M6 6l12 12M18 6 6 18" />
        </svg>
      </summary>
      <div className="absolute top-[calc(100%+10px)] right-0 z-30 w-[min(300px,calc(100vw-40px))] rounded-2xl border border-line bg-surface p-2 shadow-[0_20px_40px_-20px_rgba(17,24,39,.45)]">
        {children}
      </div>
    </details>
  );
}
