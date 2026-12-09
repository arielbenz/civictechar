import "server-only";
import type postgres from "postgres";

/**
 * Deja las organizaciones de un proyecto exactamente como `slugs`, dentro de la transacción de quien
 * guarda (moderar o editar una ficha). Los slugs que no existen se ignoran.
 */
export async function setProjectOrgs(
  tx: postgres.TransactionSql,
  projectId: string,
  slugs: string[],
) {
  await tx`delete from project_organizations where project_id = ${projectId}::uuid`;
  if (slugs.length === 0) return;
  await tx`
    insert into project_organizations (project_id, organization_id)
    select ${projectId}::uuid, o.id from organizations o where o.slug = any(${slugs}::text[])
    on conflict do nothing`;
}
