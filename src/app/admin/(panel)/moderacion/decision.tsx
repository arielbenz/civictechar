import { useState } from "react";
import { type QueueItem, REASONS } from "@/lib/moderation";

/** Publicar, rechazar (con motivo) o dejar para después. */
export function Decision({
  entity,
  emailEnabled,
  pending,
  rejecting,
  setRejecting,
  error,
  setError,
  onPublish,
  onReject,
  onSkip,
}: {
  entity: QueueItem["entity"];
  emailEnabled: boolean;
  pending: boolean;
  rejecting: boolean;
  setRejecting: (on: boolean) => void;
  error: string;
  setError: (e: string) => void;
  onPublish: () => void;
  onReject: (reason: string) => void;
  onSkip: () => void;
}) {
  const [reason, setReason] = useState("");
  return (
    <div className="flex flex-col gap-4 rounded-3xl bg-white px-8 py-6">
      {rejecting && (
        <div className="flex flex-col gap-3">
          <p className="m-0 font-semibold">
            ¿Por qué no entra?{" "}
            {emailEnabled
              ? "Se lo mandamos por mail a quien lo sumó."
              : "Después le podés avisar por mail."}
          </p>
          <div className="flex flex-wrap gap-2">
            {REASONS[entity].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setReason(r)}
                aria-pressed={reason === r}
                className="btn btn-toggle btn-sm"
              >
                {r}
              </button>
            ))}
          </div>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={2}
            placeholder="O escribí el motivo"
            className="field rounded-xl!"
          />
        </div>
      )}
      {error && (
        <p role="alert" className="field-error">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        {!rejecting ? (
          <>
            <button
              type="button"
              disabled={pending}
              onClick={onPublish}
              className="btn btn-success"
            >
              Publicar
            </button>
            <button
              type="button"
              onClick={() => (setRejecting(true), setReason(""), setError(""))}
              className="btn btn-danger-outline"
            >
              Rechazar
            </button>
            <button
              type="button"
              onClick={onSkip}
              className="btn btn-ghost ml-auto"
            >
              Dejar para después →
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              disabled={pending}
              onClick={() =>
                reason.trim()
                  ? onReject(reason.trim())
                  : setError("Elegí o escribí un motivo.")
              }
              className="btn btn-danger"
            >
              Rechazar
            </button>
            <button
              type="button"
              onClick={() => (setRejecting(false), setError(""))}
              className="btn btn-ghost"
            >
              Cancelar
            </button>
          </>
        )}
      </div>
    </div>
  );
}
