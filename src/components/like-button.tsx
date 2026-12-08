"use client";

import { useEffect, useState, useTransition } from "react";
import { toggleLike } from "@/app/actions/votos";
import {
  type SavedCounts,
  loadVoter,
  markVoter,
  rememberCount,
  shownCount,
} from "@/lib/voter";
import { useI18n } from "./i18n-provider";

/**
 * "Me sirvió" en la ficha: la misma lógica que en las tarjetas del mapa (voto guardado en el
 * navegador, número que no vuelve atrás al recargar, y si el servidor lo rechaza se deshace).
 */
export function LikeButton({ id, likes }: { id: string; likes: number }) {
  const { t } = useI18n();
  const [liked, setLiked] = useState(false);
  const [counts, setCounts] = useState<SavedCounts>({});
  const [, start] = useTransition();

  useEffect(() => {
    const v = loadVoter();
    // Estado que solo existe en el navegador: se lee una vez al montar.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLiked(!!v.likes[id]);
    setCounts(v.counts);
  }, [id]);

  const n = shownCount(likes, liked, counts[`likes:${id}`]);

  const toggle = () => {
    const on = !liked;
    const before = n;
    setLiked(on);
    const v = markVoter("likes", id, on);
    setCounts(rememberCount("likes", id, Math.max(0, before + (on ? 1 : -1))));
    start(async () => {
      const r = await toggleLike(id, v.id);
      if (r.ok && r.count !== undefined)
        setCounts(rememberCount("likes", id, r.count));
      else if (!r.ok) {
        setLiked(!on);
        markVoter("likes", id, !on);
        setCounts(rememberCount("likes", id, before));
      }
    });
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={liked}
      className={`pop btn ${liked ? "btn-outline text-accent" : "btn-quiet"}`}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill={liked ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M7 11v9H4v-9h3zm0 0 4-7c1.5 0 2.5 1 2.2 2.6L12.6 10H19a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 17.8 20H7" />
      </svg>
      {t.common.likeLabel}
      <span className="pop-num">{n}</span>
    </button>
  );
}
