import { NextResponse } from "next/server";

/**
 * Dirección vieja de los links de login. Ya no crea la sesión: manda a la página de confirmación,
 * donde hay que tocar "Entrar al panel" (ver src/lib/auth.ts).
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const to = new URL("/admin/login/entrar", url.origin);
  const t = url.searchParams.get("token");
  if (t) to.searchParams.set("token", t);
  return NextResponse.redirect(to);
}
