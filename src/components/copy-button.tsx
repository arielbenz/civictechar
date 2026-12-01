"use client";

import { useState } from "react";
import { useI18n } from "./i18n-provider";

export function CopyButton({
  text,
  label,
  className = "mt-6",
}: {
  text: string;
  label: string;
  className?: string;
}) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() =>
        navigator.clipboard.writeText(text).then(
          () => setCopied(true),
          () => {},
        )
      }
      className={`btn btn-outline ${className}`}
    >
      {copied ? t.common.copied : label}
    </button>
  );
}
