"use client";

import { useFormStatus } from "react-dom";

type Action = (form: FormData) => Promise<void>;

function Buttons({
  sendTest,
  sendIssue,
  pending,
  month,
}: {
  sendTest: Action;
  sendIssue: Action;
  pending: number;
  month: string;
}) {
  const { pending: busy } = useFormStatus();
  return (
    <div className="mt-5 flex flex-wrap items-center gap-3">
      <button
        type="submit"
        formAction={sendTest}
        disabled={busy}
        className="btn btn-outline"
      >
        Mandarme una prueba
      </button>
      {pending > 0 && (
        <button
          type="submit"
          formAction={sendIssue}
          disabled={busy}
          className="btn btn-primary"
          onClick={(e) => {
            if (
              !window.confirm(
                `¿Mandar el newsletter de ${month} a ${pending} ${pending === 1 ? "persona" : "personas"}? No se puede deshacer.`,
              )
            )
              e.preventDefault();
          }}
        >
          Enviar a {pending} {pending === 1 ? "suscriptor" : "suscriptores"}
        </button>
      )}
      {busy && (
        <span role="status" className="text-sm text-muted">
          Enviando…
        </span>
      )}
    </div>
  );
}

/** La intro opcional y los botones. Si el envío ya empezó, la intro queda fija. */
export function SendForm({
  sendTest,
  sendIssue,
  pending,
  month,
  intro,
  locked,
}: {
  sendTest: Action;
  sendIssue: Action;
  pending: number;
  month: string;
  intro: { es: string; en: string };
  locked: boolean;
}) {
  return (
    <form>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {(
          [
            ["intro_es", "Intro en castellano (opcional)", intro.es],
            ["intro_en", "Intro en inglés (opcional)", intro.en],
          ] as const
        ).map(([name, label, value]) => (
          <label key={name} className="flex flex-col gap-1.5 text-sm">
            <span className="font-semibold">{label}</span>
            <textarea
              name={name}
              defaultValue={value}
              readOnly={locked}
              maxLength={1000}
              rows={3}
              placeholder="Unas líneas arriba de todo, por ejemplo un saludo o una novedad del sitio."
              className="rounded-xl border border-line bg-white px-3 py-2 text-[15px] read-only:bg-soft"
            />
          </label>
        ))}
      </div>
      {locked && (
        <p className="mt-2 mb-0 text-sm text-muted">
          El envío ya empezó: la intro queda como salió la primera vez.
        </p>
      )}
      <Buttons
        sendTest={sendTest}
        sendIssue={sendIssue}
        pending={pending}
        month={month}
      />
    </form>
  );
}
