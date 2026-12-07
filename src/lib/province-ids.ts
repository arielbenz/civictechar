/**
 * Los ids de las 24 provincias, sin las formas del mapa: el proxy los necesita para mandar
 * /provincia/narnia al 404, y geo.ts (con las formas) pesa demasiado para cargarlo ahí.
 * Un test verifica que coincidan con los de geo.ts.
 */
export const PROVINCE_IDS: ReadonlySet<string> = new Set([
  "entre-rios",
  "salta",
  "jujuy",
  "formosa",
  "misiones",
  "chaco",
  "corrientes",
  "catamarca",
  "la-rioja",
  "san-juan",
  "mendoza",
  "neuquen",
  "chubut",
  "rio-negro",
  "santa-cruz",
  "tierra-del-fuego",
  "buenos-aires",
  "caba",
  "santa-fe",
  "tucuman",
  "santiago-del-estero",
  "san-luis",
  "la-pampa",
  "cordoba",
]);
