/**
 * La dirección pública del sitio, para links absolutos (mails, feed, sitemap, imágenes para
 * compartir). Una sola, para todo: antes había 15 copias con dos valores por defecto distintos, y
 * sin NEXT_PUBLIC_SITE_URL los mails apuntaban a localhost mientras el SEO apuntaba a civictech.ar.
 * En local, los scripts de prueba la definen; si falta, en desarrollo es localhost:3000.
 */
export const SITE =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.NODE_ENV === "development"
    ? "http://localhost:3000"
    : "https://civictech.ar");
