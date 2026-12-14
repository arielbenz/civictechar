/**
 * Temas que se juntaron con otros en la migración 0031 (#95): el viejo → el que lo reemplazó.
 * Sus páginas (/tema/<viejo> y /en/tema/<viejo>) redirigen a la del tema nuevo desde next.config.ts:
 * Google ya las conocía y, sin la redirección, las marca como 404.
 * "Otro" no está: sigue siendo un tema que se puede elegir.
 */
export const TEMAS_VIEJOS: Record<string, string> = {
  Calles: "Reclamos",
  "Datos sociales": "Datos abiertos",
  "Espacios verdes": "Ambiente",
  Reciclaje: "Ambiente",
  Legislativo: "Participación",
  Elecciones: "Participación",
  Ríos: "Inundaciones",
  Emergencias: "Inundaciones",
  Memoria: "Patrimonio",
  Historia: "Patrimonio",
  "Financiamiento político": "Transparencia",
  Aves: "Biodiversidad",
  Semillas: "Biodiversidad",
  Género: "Seguridad",
  Vivienda: "Vivienda y barrios",
  "Espacio urbano": "Vivienda y barrios",
  "Barrios populares": "Vivienda y barrios",
  "Economía del conocimiento": "Trabajo",
  Tránsito: "Transporte",
  Frontera: "Transporte",
  Vinchucas: "Salud",
  Mascotas: "Animales",
  Alimentación: "Inclusión",
};
