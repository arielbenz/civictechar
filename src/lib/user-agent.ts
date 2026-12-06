/** "Chrome en Mac", "Safari en iPhone"…: para la lista de sesiones y el aviso de ingreso. */
export function describeUserAgent(ua: string | null | undefined): string {
  if (!ua) return "Navegador desconocido";
  const browser = /Edg\//.test(ua)
    ? "Edge"
    : /OPR\/|Opera/.test(ua)
      ? "Opera"
      : /Firefox\//.test(ua)
        ? "Firefox"
        : /Chrome\/|CriOS\//.test(ua)
          ? "Chrome"
          : /Safari\//.test(ua)
            ? "Safari"
            : "Navegador";
  const os = /iPhone/.test(ua)
    ? "iPhone"
    : /iPad/.test(ua)
      ? "iPad"
      : /Android/.test(ua)
        ? "Android"
        : /Mac OS X|Macintosh/.test(ua)
          ? "Mac"
          : /Windows/.test(ua)
            ? "Windows"
            : /Linux/.test(ua)
              ? "Linux"
              : "";
  return os ? `${browser} en ${os}` : browser;
}

/** País del encabezado de Vercel (código ISO) a nombre, si se puede. */
export function countryName(code: string | null | undefined): string | null {
  if (!code || !/^[A-Z]{2}$/.test(code)) return null;
  try {
    return (
      new Intl.DisplayNames(["es-AR"], { type: "region" }).of(code) ?? code
    );
  } catch {
    return code;
  }
}
