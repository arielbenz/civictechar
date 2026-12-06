import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LogoMark, Wordmark } from "@/components/brand";
import { checkLoginLink } from "@/lib/auth";
import { DEMO } from "@/lib/db";
import { enterPanel } from "../../actions";

export const metadata: Metadata = {
  title: "Entrar al panel",
  robots: { index: false },
};

/**
 * Adonde lleva el link del mail. No crea la sesión solo con abrirlo: hay que tocar el botón.
 * Así los filtros de correo que abren los links no gastan el token.
 */
async function Confirm({ searchParams }: PageProps<"/admin/login/entrar">) {
  const raw = (await searchParams).token;
  const token = typeof raw === "string" ? raw : "";
  const state = DEMO ? "ok" : await checkLoginLink(token);

  if (state !== "ok")
    return (
      <>
        <h1 className="mt-8 font-display text-[28px] font-bold tracking-[-0.02em]">
          {state === "other-browser"
            ? "Abrilo donde lo pediste"
            : "Este link ya no sirve"}
        </h1>
        <p className="mt-3 text-[15px] leading-[1.6] text-muted">
          {state === "other-browser"
            ? "Por seguridad, el link solo funciona en el mismo navegador donde pediste entrar. Abrilo ahí, o pedí uno nuevo desde este."
            : "Venció (dura 15 minutos) o ya se usó. Pedí uno nuevo."}
        </p>
        <Link href="/admin/login" className="btn btn-primary mt-6">
          Pedir otro link
        </Link>
      </>
    );

  return (
    <>
      <h1 className="mt-8 font-display text-[28px] font-bold tracking-[-0.02em]">
        Entrar al panel
      </h1>
      <p className="mt-3 text-[15px] leading-[1.6] text-muted">
        Confirmá para abrir tu sesión en este navegador. Te va a llegar un mail
        avisando del ingreso.
      </p>
      <form action={enterPanel} className="mt-6">
        <input type="hidden" name="token" value={token} />
        <button className="btn btn-primary w-full">Entrar al panel</button>
      </form>
    </>
  );
}

export default function Page(props: PageProps<"/admin/login/entrar">) {
  return (
    <main className="grid min-h-screen place-items-center bg-soft px-6">
      <div className="w-full max-w-105 rounded-3xl bg-white p-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 font-display text-xl font-bold tracking-[-0.03em] no-underline"
        >
          <LogoMark />
          <Wordmark />
        </Link>
        <Suspense
          fallback={<p className="mt-8 text-muted">Revisando el link…</p>}
        >
          <Confirm {...props} />
        </Suspense>
      </div>
    </main>
  );
}
