"use client";

/** Marca anónima en el navegador (`ct_votos`) para no contar dos veces un voto o un "Me sirvió". */
type Kind = "likes" | "votes" | "takes";
/** Conteo que vio la persona después de tocar el botón, con cuándo: `"likes:<id>"` → [conteo, ms]. */
export type SavedCounts = Record<string, [number, number]>;
type Store = {
  id: string;
  likes: Record<string, true>;
  votes: Record<string, true>;
  takes: Record<string, true>;
  counts: SavedCounts;
};
const KEY = "ct_votos";
/** Más que lo que tarda en refrescarse la caché de la página: después de eso manda el número del servidor. */
const FRESH_MS = 60 * 60 * 1000;

export function loadVoter(): Store {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || "null") as Store | null;
    if (s?.id) {
      const now = Date.now();
      const counts = Object.fromEntries(
        Object.entries(s.counts ?? {}).filter(
          ([, [, at]]) => now - at < FRESH_MS,
        ),
      );
      return {
        id: s.id,
        likes: s.likes ?? {},
        votes: s.votes ?? {},
        takes: s.takes ?? {},
        counts,
      };
    }
  } catch {}
  const fresh: Store = {
    id: crypto.randomUUID(),
    likes: {},
    votes: {},
    takes: {},
    counts: {},
  };
  saveVoter(fresh);
  return fresh;
}

export function saveVoter(s: Store) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {}
}

export function markVoter(kind: Kind, id: string, on: boolean) {
  const s = loadVoter();
  if (on) s[kind][id] = true;
  else delete s[kind][id];
  saveVoter(s);
  return s;
}

/** Guarda el conteo que se muestra después de votar: primero el estimado y después el que devuelve el servidor. */
export function rememberCount(kind: Kind, id: string, n: number) {
  const s = loadVoter();
  s.counts[`${kind}:${id}`] = [n, Date.now()];
  saveVoter(s);
  return s.counts;
}

/**
 * El número a mostrar. El de la página puede venir de una caché de antes del voto: mientras haya un conteo
 * guardado (`loadVoter` descarta los de más de una hora), si votaste se muestra el mayor de los dos y si
 * sacaste el voto, el menor. Así un voto no "desaparece" al recargar, y tampoco se cuenta dos veces cuando
 * la caché ya lo incluye. No mira la hora: corre en el render, también en el del servidor.
 */
export function shownCount(
  server: number,
  on: boolean,
  saved: [number, number] | undefined,
) {
  if (!saved) return server;
  return on ? Math.max(server, saved[0]) : Math.min(server, saved[0]);
}
