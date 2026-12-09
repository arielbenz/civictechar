/**
 * El dominio de un link, para mostrarlo: "https://www.cotacero.ar/mapa" → "cotacero.ar".
 * Las copias de web.archive.org muestran el sitio original. Si el link no se entiende, null.
 */
export function displayHost(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    const archived =
      u.hostname === "web.archive.org" && u.pathname.match(/https?:\/\/[^/]+/);
    const host = archived ? new URL(archived[0]).hostname : u.hostname;
    return host.replace(/^www\./, "");
  } catch {
    return null;
  }
}
