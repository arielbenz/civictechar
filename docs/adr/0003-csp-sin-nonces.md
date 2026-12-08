# 0003: CSP sin nonces

**Estado:** vigente.

**Contexto.** Una Content Security Policy con nonces es la más estricta, pero el nonce cambia en cada pedido: todas las páginas pasarían a renderizarse en cada visita y se perdería el prerender parcial de Next (ver la guía de CSP en `node_modules/next/dist/docs`).

**Decisión.** La CSP (`next.config.ts`) va sin nonces y con `'unsafe-inline'` para los scripts en línea (Next, el tema, el JSON-LD, el arranque de GTM). Lo que sí limita es de dónde se cargan scripts, frames y conexiones: solo Google Tag Manager/Analytics, Cloudflare Turnstile y, en los previews, `vercel.live`. Las imágenes de otros sitios que se sirven desde el nuestro (`/api/logo`) tienen su propia CSP, más cerrada.

**Consecuencias.** Cada servicio externo que cargue algo en el navegador hay que sumarlo a la CSP. Si un tercero necesita conexión, mejor reenviarlo por el propio dominio con `rewrites`.
