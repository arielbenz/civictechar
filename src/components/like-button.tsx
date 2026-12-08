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

/** Avisa a los otros botones del mismo proyecto (en la ficha hay dos: el de arriba y el de la barra del celular). */
const SYNC = "civictech:like";

/**
 * "Me sirvió" en la ficha: la misma lógica que en las tarjetas del mapa (voto guardado en el
 * navegador, número que no vuelve atrás al recargar, y si el servidor lo rechaza se deshace).
 * Sin votos no muestra el número: un 0 no le dice nada a nadie.
 */
export function LikeButton({
  id,
  likes,
  size,
}: {
  id: string;
  likes: number;
  size?: "sm";
}) {
  const { t } = useI18n();
  const [liked, setLiked] = useState(false);
  const [counts, setCounts] = useState<SavedCounts>({});
  const [, start] = useTransition();

  useEffect(() => {
    const read = () => {
      const v = loadVoter();
      setLiked(!!v.likes[id]);
      setCounts(v.counts);
    };
    // Estado que solo existe en el navegador: se lee al montar y cada vez que otro botón vota.
    read();
    const onSync = (e: Event) => (e as CustomEvent).detail === id && read();
    window.addEventListener(SYNC, onSync);
    return () => window.removeEventListener(SYNC, onSync);
  }, [id]);
  const sync = () =>
    window.dispatchEvent(new CustomEvent(SYNC, { detail: id }));

  const n = shownCount(likes, liked, counts[`likes:${id}`]);

  const toggle = () => {
    const on = !liked;
    const before = n;
    setLiked(on);
    const v = markVoter("likes", id, on);
    setCounts(rememberCount("likes", id, Math.max(0, before + (on ? 1 : -1))));
    sync();
    start(async () => {
      const r = await toggleLike(id, v.id);
      if (r.ok && r.count !== undefined)
        setCounts(rememberCount("likes", id, r.count));
      else if (!r.ok) {
        setLiked(!on);
        markVoter("likes", id, !on);
        setCounts(rememberCount("likes", id, before));
      }
      sync();
    });
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={liked}
      className={`pop btn ${size === "sm" ? "btn-sm" : ""} ${liked ? "btn-outline text-accent" : "btn-quiet"}`}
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
      {n > 0 && <span className="pop-num">{n}</span>}
    </button>
  );
}
