import type { NextConfig } from "next";
import { temaRedirects } from "./src/lib/temas";

const isDev = process.env.NODE_ENV === "development";
// En los previews de Vercel se inyecta la barra de comentarios (vercel.live).
const isPreview = process.env.VERCEL_ENV === "preview";
const vercelLive = isPreview ? " https://vercel.live" : "";

// Google Analytics con Google Signals: los hosts que pide Google para GA4 (incluye ga-audiences en google.com / google.com.ar).
const google =
  "https://*.google-analytics.com https://*.analytics.google.com https://analytics.google.com https://*.googletagmanager.com https://*.g.doubleclick.net https://www.google.com https://www.google.com.ar";

/**
 * Política de seguridad de contenido. Sin nonces: con nonces todas las páginas pasarían a renderizarse
 * en cada pedido y se perdería el prerender parcial (ver la guía de CSP en node_modules/next/dist/docs).
 * Por eso los scripts inline (Next, tema, JSON-LD, arranque de GTM) van con 'unsafe-inline', y lo que
 * suma la política es limitar de dónde se cargan scripts, frames y conexiones.
 * Si se suma un servicio externo (scripts, iframes, fetch desde el navegador), hay que agregarlo acá.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://www.googletagmanager.com https://challenges.cloudflare.com${vercelLive}`,
  `style-src 'self' 'unsafe-inline'${vercelLive}`,
  `img-src 'self' data: blob: ${google}${vercelLive}`,
  `font-src 'self'${vercelLive}`,
  `connect-src 'self' ${google} https://challenges.cloudflare.com${vercelLive}${isPreview ? " wss://ws-us3.pusher.com" : ""}`,
  `frame-src https://challenges.cloudflare.com https://www.googletagmanager.com${vercelLive}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Los temas que se juntaron con otros (#95) llevan a la página del tema nuevo.
  async redirects() {
    return temaRedirects();
  },
  // Cabeceras de seguridad para todas las rutas.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Que otros sitios no puedan meter civictech.ar en un iframe.
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: csp },
          {
            key: "Permissions-Policy",
            value:
              "camera=(), microphone=(), geolocation=(), browsing-topics=()",
          },
        ],
      },
      {
        // Los logos vienen de otros sitios y se sirven desde el nuestro: si alguno es un SVG y
        // alguien lo abre directo, que no pueda correr scripts ni cargar nada (pisa la CSP de arriba).
        source: "/api/logo/:slug",
        headers: [
          {
            key: "Content-Security-Policy",
            value: "default-src 'none'; style-src 'unsafe-inline'; sandbox",
          },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      { source: "/api/proyectos.json", destination: "/api/proyectos" },
      { source: "/api/proyectos.csv", destination: "/api/proyectos/csv" },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
