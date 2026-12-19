// Prueba de humo: pide las rutas principales a un sitio que ya está corriendo y revisa que
// respondan lo que tienen que responder. Atrapa los errores que solo aparecen al servir la página
// (caché, prerender, datos), que el build no ve.
//
// Uso: con el sitio levantado (por ejemplo `npm run build && npm start`), `npm run smoke`.
// En el CI corre contra el build de demo. SMOKE_URL cambia la dirección (por defecto, localhost:3000).

const BASE = process.env.SMOKE_URL || "http://localhost:3000";

/** [ruta, código esperado, texto que tiene que aparecer ("" = no se mira) o a dónde redirige, si es 3xx] */
const CHECKS = [
  ["/", 200, 'id="mapa"'],
  ["/en", 200, '<html lang="en"'],
  // En inglés, la imagen para compartir es la de los textos en inglés (y la de castellano sigue en la raíz).
  ["/en", 200, "/en/opengraph-image?v="],
  ["/en/sumar", 200, "/en/opengraph-image?v="],
  ["/en/opengraph-image", 200, ""],
  ["/opengraph-image", 200, ""],
  ["/proyecto/cota-cero", 200, "Cota Cero"],
  ["/en/proyecto/cota-cero", 200, "Cota Cero"],
  // La imagen de la ficha va versionada con los datos: si no, X muestra la vieja.
  ["/proyecto/cota-cero", 200, "/es/proyecto/cota-cero/opengraph-image?v="],
  ["/provincia/santa-fe", 200, "Santa Fe"],
  ["/en/provincia/santa-fe", 200, "Santa Fe"],
  // La imagen de la provincia va versionada con sus números, como la de las fichas.
  ["/provincia/santa-fe", 200, "/es/provincia/santa-fe/opengraph-image?v="],
  ["/sumar", 200, "<form"],
  ["/legales", 200, 'id="cookies"'],
  ["/estadisticas", 200, "CABA"],
  ["/estadisticas", 200, 'id="desafio"'],
  // Apertura y salud de los links (la curva de crecimiento no sale en demo: sus datos no tienen fecha).
  ["/estadisticas", 200, 'id="apertura"'],
  ["/estadisticas", 200, "links revisados por el robot"],
  ["/proyecto-del-mes", 200, "<main"],
  ["/recursos", 200, "<main"],
  ["/temas", 200, "/tema/reclamos"],
  ["/organizaciones", 200, "/organizacion/chequeado"],
  ["/organizacion/chequeado", 200, "Chequeo Colectivo"],
  ["/en/organizacion/chequeado", 200, "Chequeado"],
  ["/tema/reclamos", 200, "Apps de reclamos municipales"],
  ["/en/tema/reclamos", 200, "Apps to report city issues"],
  ["/colaborar", 200, "<main"],
  ["/metodologia", 200, 'id="estados"'],
  ["/en/metodologia", 200, "How we build the map"],
  ["/quienes-somos", 200, "Quién hace civictech.ar"],
  ["/en/quienes-somos", 200, "Who makes civictech.ar"],
  ["/datos", 200, "buscan_ayuda"],
  ["/articulos", 200, "/articulos/que-es-la-civic-tech"],
  ["/articulos/que-es-la-civic-tech", 200, '"@type":"Article"'],
  ["/en/articulos/que-es-la-civic-tech", 200, "What is civic tech?"],
  ["/articulos/tecnologia-civica-argentina-2026", 200, "Tierra del Fuego"],
  [
    "/articulos/antes-de-hacer-tu-app",
    200,
    "Cinco preguntas antes de arrancar",
  ],
  [
    "/en/articulos/antes-de-hacer-tu-app",
    200,
    "Five questions before you start",
  ],
  ["/en/datos", 200, "Use the map&#x27;s data"],
  ["/newsletter/baja?token=no-es-un-token", 200, "<main"],
  // El 404 llega como un esqueleto que se completa en el navegador: acá solo se mira el código.
  // Las páginas con slug (proyecto, tema, organización) dan 404 en Vercel, pero con `next start` el
  // primer pedido a un slug que no existe puede salir 200: por eso acá solo se prueban estas dos.
  ["/provincia/narnia", 404, ""],
  ["/esto-no-existe", 404, ""],
  ["/feed.xml", 200, "<rss"],
  ["/sitemap.xml", 200, "<urlset"],
  ["/robots.txt", 200, "Sitemap:"],
  ["/llms.txt", 200, "civictech.ar"],
  ["/insignia.svg", 200, "<svg"],
  ["/api/proyectos", 200, '"nombre"'],
  // El servidor MCP responde por POST; un GET da 405 con un texto que lo explica.
  ["/mcp", 405, "POST"],
  ["/api/proyectos.csv", 200, "nombre,slug,provincia"],
  // Los filtros de la API y del feed (tema y estado con guiones, como en la dirección de /tema).
  ["/api/proyectos?tema=inundaciones&estado=activo", 200, '"cota-cero"'],
  ["/feed.xml?tema=inundaciones", 200, "/feed.xml?tema=inundaciones"],
  // Redirecciones: sin barra final y sin el prefijo /es.
  ["/sumar/", 308, "/sumar"],
  ["/es/sumar", 308, "/sumar"],
];

let failed = 0;
for (const [path, status, expected] of CHECKS) {
  let problem = "";
  try {
    const res = await fetch(BASE + path, {
      redirect: "manual",
      signal: AbortSignal.timeout(30_000),
    });
    if (res.status !== status) problem = `respondió ${res.status}`;
    else if (status >= 300 && status < 400) {
      const to = new URL(res.headers.get("location") ?? "", BASE).pathname;
      if (to !== expected) problem = `redirige a ${to}`;
    } else if (!(await res.text()).includes(expected))
      problem = `no aparece ${JSON.stringify(expected)}`;
  } catch (e) {
    problem = e instanceof Error ? e.message : String(e);
  }
  if (problem) failed++;
  console.log(
    `${problem ? "✗" : "✓"} ${status} ${path}${problem ? ` — ${problem}` : ""}`,
  );
}

if (failed) {
  console.error(`\n${failed} de ${CHECKS.length} rutas fallaron.`);
  process.exit(1);
}
console.log(`\nLas ${CHECKS.length} rutas responden bien.`);
