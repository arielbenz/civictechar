import "server-only";
import { db } from "./db";

/** "Rosario, Santa Fe" para los avisos a quienes moderan. `null` = todo el país. */
export async function placeName(provinceId: string | null, place: string) {
  if (!provinceId) return "todo el país";
  let province = provinceId;
  try {
    const [row] =
      await db()`select name from provinces where id = ${provinceId}`;
    if (row) province = row.name;
  } catch {}
  return place.trim() ? `${place.trim()}, ${province}` : province;
}
