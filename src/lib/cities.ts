/**
 * Dónde cae cada ciudad en el mapa (las coordenadas del SVG de `geo.ts`, viewBox "0 -10 440 1010").
 *
 * El mapa es una Mercator: la calibramos con los bordes de varias provincias (Jujuy, Misiones,
 * Mendoza, Buenos Aires, Santa Cruz) y el error queda en ~1 px. Para sumar una ciudad alcanza
 * con agregar su latitud y longitud a CITIES, con el mismo nombre que se carga en `place`.
 */

const X = { a: 21.28838, b: 1573.9514 };
const Y = { a: -1216.60629, b: -450.62714 };

/** Latitud y longitud → punto del mapa. */
export function project(lat: number, lon: number): [number, number] {
  const m = Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
  return [round(X.a * lon + X.b), round(Y.a * m + Y.b)];
}

const round = (n: number) => Math.round(n * 10) / 10;

/** Ciudades con proyectos, por el texto de `place`. Algunas van corridas para caer dentro de su provincia. */
const CITIES: Record<string, [number, number]> = {
  "Mar del Plata": [-38.0, -57.55],
  "Cuenca Matanza Riachuelo": [-34.9, -58.75],
  "San Fernando del Valle de Catamarca": [-28.47, -65.78],
  Catamarca: [-28.47, -65.78],
  Resistencia: [-27.46, -58.99],
  "Resistencia y Corrientes": [-27.46, -58.99],
  Córdoba: [-31.42, -64.18],
  Corrientes: [-27.47, -58.83],
  "Concepción del Uruguay": [-32.48, -58.24],
  Paraná: [-31.73, -60.53],
  "Crespo y Paraná": [-31.73, -60.53],
  Formosa: [-26.18, -58.18],
  Jujuy: [-24.19, -65.3],
  "San Salvador de Jujuy": [-24.19, -65.3],
  "Santa Rosa": [-36.62, -64.29],
  Mendoza: [-32.89, -68.83],
  Posadas: [-27.37, -55.9],
  "Posadas e Iguazú": [-26.96, -54.77],
  Neuquén: [-38.95, -68.06],
  "Villa La Angostura": [-40.76, -71.65],
  Bariloche: [-41.13, -71.3],
  Salta: [-24.79, -65.41],
  "San Juan": [-31.54, -68.54],
  "San Luis": [-33.3, -66.34],
  Rosario: [-32.95, -60.64],
  "Rosario (zona sur)": [-32.99, -60.66],
  "Rosario y región": [-32.93, -60.68],
  "Santa Fe": [-31.63, -60.7],
  "Santiago del Estero": [-27.79, -64.26],
  "Río Grande": [-53.8, -67.95],
  Ushuaia: [-54.8, -68.3],
  "San Miguel de Tucumán": [-26.82, -65.22],
  Tucumán: [-26.82, -65.22],
  Rawson: [-43.3, -65.1],
  Viedma: [-40.81, -63.2],
  "La Plata": [-34.92, -57.95],
  "Bahía Blanca": [-38.72, -62.27],
  "La Rioja": [-29.41, -66.86],
  "Río Gallegos": [-51.62, -69.22],
};

/** El punto de CABA en el mapa (es un círculo, no una forma). */
export const CABA_POINT: [number, number] = [330, 334];

/** Nombres que son toda la provincia (su capital se llama distinto): no son una ciudad. */
const WHOLE = new Set([
  "Buenos Aires",
  "Chaco",
  "Chubut",
  "Entre Ríos",
  "La Pampa",
  "Misiones",
  "Río Negro",
  "Santa Cruz",
  "Tierra del Fuego",
]);

/** Dónde dibujar un proyecto: su ciudad, o CABA. Sin ciudad conocida (o nacional), nada. */
export function placePoint(p: {
  place: string | null;
  province_id: string | null;
  is_national: boolean;
}): [number, number] | null {
  if (p.is_national || !p.province_id) return null;
  if (p.province_id === "caba") return CABA_POINT;
  const place = p.place?.trim();
  if (!place || /^provincia/i.test(place) || WHOLE.has(place)) return null;
  const c = CITIES[place];
  return c ? project(c[0], c[1]) : null;
}

export type CityDot = {
  /** "x,y": sirve de key y para saber qué punto marcar. */
  key: string;
  x: number;
  y: number;
  /** El nombre más usado entre los proyectos de ese punto. */
  name: string;
  count: number;
};

/** Un punto por lugar, juntando los que caen en el mismo sitio ("Rosario", "Rosario y región"…). Ordenados de norte a sur. */
export function cityDots<
  T extends {
    place: string | null;
    province_id: string | null;
    is_national: boolean;
  },
>(projects: T[]): CityDot[] {
  const groups: (CityDot & { names: Map<string, number> })[] = [];
  for (const p of projects) {
    const pt = placePoint(p);
    if (!pt) continue;
    const name = p.province_id === "caba" ? "CABA" : p.place!.trim();
    const g = groups.find((q) => Math.hypot(q.x - pt[0], q.y - pt[1]) < 3);
    if (g) {
      g.count += 1;
      g.names.set(name, (g.names.get(name) ?? 0) + 1);
    } else {
      groups.push({
        key: `${pt[0]},${pt[1]}`,
        x: pt[0],
        y: pt[1],
        name,
        count: 1,
        names: new Map([[name, 1]]),
      });
    }
  }
  return groups
    .map(({ names, ...g }) => ({
      ...g,
      name: [...names].sort(
        (a, b) => b[1] - a[1] || a[0].length - b[0].length,
      )[0][0],
    }))
    .sort((a, b) => a.y - b.y);
}

/** La key del punto de un proyecto (o "" si no tiene). */
export const pointKey = (p: Parameters<typeof placePoint>[0]) => {
  const pt = placePoint(p);
  return pt ? `${pt[0]},${pt[1]}` : "";
};
