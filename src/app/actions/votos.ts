"use server";

import { updateTag } from "next/cache";
import { headers } from "next/headers";
import { type CountResult, fail, ok } from "@/lib/action-result";
import { DEMO, db } from "@/lib/db";
import { UUID_RE } from "@/lib/types";

// Votos anónimos: "Me sirvió" en los proyectos y votos y "Yo lo encaro" en los problemas.

/** Cuántos votos por hora acepta cada IP ("Me sirvió" y votos de problemas, sumados). */
const VOTES_PER_HOUR = 30;

/**
 * Límite de votos por IP: el id de votante lo genera el navegador, así que sin esto un script podía
 * inventar ids y sumar votos sin fin. La base guarda solo un hash con sal que cambia cada día
 * (ver la migración 0028). Si la base falla, deja votar: el límite no puede cortar a todos.
 */
async function voteAllowed() {
  const h = await headers();
  const ip =
    h.get("x-forwarded-for")?.split(",")[0].trim() ||
    h.get("x-real-ip") ||
    "sin-ip";
  try {
    const [{ ok }] =
      await db()`select vote_allowed(${ip}, ${VOTES_PER_HOUR}) as ok`;
    return ok as boolean;
  } catch (e) {
    console.error(e);
    return true;
  }
}

const TOO_MANY_VOTES = "Demasiados votos seguidos: probá de nuevo en un rato.";

/**
 * "Me sirvió" en un proyecto. Devuelve cuántos tiene ahora y vence la caché de proyectos, así al
 * recargar se ve el voto (antes la página seguía mostrando el número viejo unos minutos).
 */
export async function toggleLike(
  projectId: string,
  voterId: string,
): Promise<CountResult> {
  if (!UUID_RE.test(voterId)) return fail("Voto inválido.");
  if (DEMO) return ok();
  if (!UUID_RE.test(projectId)) return fail("Proyecto inválido.");
  if (!(await voteAllowed())) return fail(TOO_MANY_VOTES);
  try {
    await db()`select toggle_project_like(${projectId}::uuid, ${voterId}::uuid)`;
    const [{ n }] =
      await db()`select count(*)::int as n from project_likes where project_id = ${projectId}::uuid`;
    updateTag("projects");
    return { ok: true, count: n };
  } catch {
    return fail("No se pudo guardar.");
  }
}

export async function toggleProblem(
  kind: "vote" | "take",
  problemId: string,
  voterId: string,
): Promise<CountResult> {
  if (!UUID_RE.test(voterId)) return fail("Voto inválido.");
  if (DEMO) return ok();
  if (!UUID_RE.test(problemId)) return fail("Problema inválido.");
  if (!(await voteAllowed())) return fail(TOO_MANY_VOTES);
  try {
    // El conteo va en otra consulta: dentro de la misma no se ve lo que acaba de cambiar la función.
    let n: number;
    if (kind === "vote") {
      await db()`select toggle_problem_vote(${problemId}::uuid, ${voterId}::uuid)`;
      [{ n }] =
        await db()`select count(*)::int as n from problem_votes where problem_id = ${problemId}::uuid`;
    } else {
      await db()`select toggle_problem_taker(${problemId}::uuid, ${voterId}::uuid)`;
      [{ n }] =
        await db()`select count(*)::int as n from problem_takers where problem_id = ${problemId}::uuid`;
    }
    updateTag("problems");
    return { ok: true, count: n };
  } catch {
    return fail("No se pudo guardar.");
  }
}
