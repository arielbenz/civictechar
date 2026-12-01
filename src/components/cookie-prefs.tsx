"use client";

import { useState } from "react";
import { saveChoice, useConsent } from "@/lib/consent";
import { Switch } from "./cookie-consent";
import { useI18n } from "./i18n-provider";

/** Panel de la página de cookies para cambiar la elección. */
export function CookiePrefs() {
  const c = useI18n().t.cookies;
  const { choice, ready } = useConsent();
  const [draft, setDraft] = useState<boolean | null>(null);
  const [saved, setSaved] = useState(false);
  const an = draft ?? choice === "todas";

  return (
    <div>
      <div className="max-w-160 rounded-[20px] border-[1.5px] border-line px-6 py-2">
        <div className="flex items-center justify-between gap-5 border-b border-line-soft py-4.5">
          <div>
            <p className="m-0! font-semibold text-ink!">{c.necessary}</p>
            <p className="mt-0.5! mb-0! text-[15px]!">{c.necessaryLong}</p>
          </div>
          <span className="flex-none text-sm font-semibold text-muted">
            {c.alwaysOn}
          </span>
        </div>
        <div className="flex items-center justify-between gap-5 py-4.5">
          <div>
            <p className="m-0! font-semibold text-ink!">{c.analytics}</p>
            <p className="mt-0.5! mb-0! text-[15px]!">{c.analyticsLong}</p>
          </div>
          <Switch
            on={ready && an}
            onToggle={() => {
              setDraft(!an);
              setSaved(false);
            }}
            label={c.analyticsLabel}
          />
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={() => {
            saveChoice(an ? "todas" : "necesarias");
            setSaved(true);
          }}
          className="btn btn-primary"
        >
          {c.save}
        </button>
        {saved && (
          <span role="status" className="text-[15px] font-medium text-success">
            {c.saved} {an ? c.savedAll : c.savedNecessary}
          </span>
        )}
      </div>
    </div>
  );
}
