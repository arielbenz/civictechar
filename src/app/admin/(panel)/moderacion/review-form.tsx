import {
  ESTADOS,
  type Estado,
  type Province,
  TIPOS,
  type Tipo,
  shortMonth,
} from "@/lib/types";
import { ago, type Draft, maxDescription } from "@/lib/moderation";
import { type OrgOption, OrgPicker } from "../org-picker";

const NATIONAL = "__pais";
const inputCls = "field min-h-12! rounded-xl! py-2.75!";

/** Los campos del envío, editables antes de publicar. */
export function ReviewForm({
  cur,
  provinces,
  orgOptions,
  aiEnabled,
  upd,
}: {
  cur: Draft;
  provinces: Province[];
  orgOptions: OrgOption[];
  aiEnabled: boolean;
  upd: <K extends keyof Draft>(k: K, v: Draft[K]) => void;
}) {
  const isProject = cur.entity === "project";
  const max = maxDescription(cur.entity);
  return (
    <div className="rounded-3xl bg-white p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="font-display text-2xl font-bold tracking-[-0.02em]">
          {isProject ? "Proyecto nuevo" : "Problema nuevo"}
        </h2>
        <span className="text-sm text-muted">Llegó {ago(cur.created_at)}</span>
      </div>

      {isProject && cur.email && (
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-[14px] bg-soft px-4 py-3.5 text-[15px]">
          <span>
            Lo mandó{" "}
            <b className="font-semibold">
              {cur.submitter_name
                ? `${cur.submitter_name} (${cur.email})`
                : cur.email}
            </b>{" "}
            ·{" "}
            {cur.role === "autor"
              ? "dice que lo hizo"
              : "lo conoce, no es el autor"}
          </span>
          <a
            href={`mailto:${cur.email}?subject=${encodeURIComponent("Tu proyecto en civictech.ar")}`}
            className="ml-auto text-sm font-semibold"
          >
            Escribirle
          </a>
        </div>
      )}

      <div className="mt-6 grid grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-x-5 gap-y-4.5">
        <label className="label">
          {isProject ? "Nombre" : "Título"}
          <input
            value={cur.title}
            onChange={(e) => upd("title", e.target.value)}
            className={inputCls}
          />
        </label>
        {isProject && (
          <label className="label">
            Link
            <input
              value={cur.url}
              onChange={(e) => upd("url", e.target.value)}
              className={inputCls}
            />
          </label>
        )}
        <label className="label col-span-full">
          <span>
            Descripción{" "}
            <span
              className={`font-normal ${cur.description.length > max ? "text-danger" : "text-faint"}`}
            >
              {cur.description.length} / {max}
            </span>
          </span>
          <textarea
            value={cur.description}
            onChange={(e) => upd("description", e.target.value)}
            rows={3}
            className="field rounded-xl!"
          />
        </label>
        {isProject && (
          <label className="label col-span-full">
            <span>
              Descripción en inglés{" "}
              <span className="font-normal text-faint">
                {aiEnabled
                  ? "(para /en; si queda vacía, la traduce la IA al publicar)"
                  : "(para /en; si queda vacía, se ve la de castellano con “(ES)”)"}
              </span>
            </span>
            <textarea
              value={cur.description_en}
              onChange={(e) => upd("description_en", e.target.value)}
              rows={3}
              lang="en"
              className="field rounded-xl!"
            />
          </label>
        )}
        <label className="label">
          Provincia
          <select
            value={cur.province_id ?? NATIONAL}
            onChange={(e) =>
              upd(
                "province_id",
                e.target.value === NATIONAL ? null : e.target.value,
              )
            }
            className={inputCls}
          >
            {isProject && <option value={NATIONAL}>Todo el país</option>}
            {provinces.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <label className="label">
          Ciudad
          <input
            value={cur.city}
            onChange={(e) => upd("city", e.target.value)}
            className={inputCls}
          />
        </label>
        <label className="label">
          Tema
          <input
            value={cur.tema}
            onChange={(e) => upd("tema", e.target.value)}
            className={inputCls}
          />
        </label>
        {isProject && (
          <>
            <label className="label">
              Quién lo hace
              <select
                value={cur.tipo ?? "Vecinos"}
                onChange={(e) => upd("tipo", e.target.value as Tipo)}
                className={inputCls}
              >
                {Object.keys(TIPOS).map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </label>
            <label className="label">
              Estado
              <select
                value={cur.status}
                onChange={(e) => upd("status", e.target.value as Estado)}
                className={inputCls}
              >
                {Object.keys(ESTADOS).map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </label>
            <label className="label">
              Repositorio
              <input
                value={cur.repo_url}
                onChange={(e) => upd("repo_url", e.target.value)}
                placeholder="github.com/…"
                className={inputCls}
              />
            </label>
            <label className="label">
              Hecho por
              <input
                value={cur.maker}
                onChange={(e) => upd("maker", e.target.value)}
                placeholder="Organización o personas"
                className={inputCls}
              />
            </label>
            <label className="label">
              Link de quien lo hace
              <input
                value={cur.maker_url}
                onChange={(e) => upd("maker_url", e.target.value)}
                placeholder="Solo personas: su sitio o LinkedIn"
                className={inputCls}
              />
            </label>
          </>
        )}
      </div>

      {isProject && (
        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2.5 text-[15px]">
          <label className="inline-flex items-center gap-2.5">
            <input
              type="checkbox"
              checked={cur.open_data}
              onChange={(e) => upd("open_data", e.target.checked)}
              className="size-5 accent-accent"
            />
            Usa o publica datos abiertos
          </label>
          <label className="inline-flex items-center gap-2.5">
            <input
              type="checkbox"
              checked={cur.checked}
              onChange={(e) => upd("checked", e.target.checked)}
              className="size-5 accent-accent"
            />
            Lo chequeé (marca «revisado» con la fecha de hoy)
          </label>
        </div>
      )}
      {isProject && (
        <div className="mt-5">
          <OrgPicker
            all={orgOptions}
            value={cur.organizations}
            onChange={(v) => upd("organizations", v)}
          />
        </div>
      )}
    </div>
  );
}

/** Cómo se va a ver la ficha en el mapa, con lo que está en el formulario. */
export function FichaPreview({
  cur,
  provName,
}: {
  cur: Draft;
  provName: (id: string | null) => string;
}) {
  const t = cur.tipo ? TIPOS[cur.tipo] : { ink: "#374151", tint: "#f3f4f6" };
  return (
    <div>
      <p className="mb-3 text-sm font-semibold text-muted">Así se va a ver</p>
      <article className="flex max-w-105 flex-col gap-2.5 rounded-[20px] border border-line bg-white p-5.5">
        <span className="flex flex-wrap gap-2 text-xs font-semibold">
          <span
            className="rounded-full px-2.5 py-1"
            style={{ background: t.tint, color: t.ink }}
          >
            {cur.tipo ?? "Sin clasificar"}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-soft px-2.5 py-1 text-body">
            <span
              className="size-1.75 rounded-full"
              style={{
                background: ESTADOS[cur.checked ? cur.status : "Sin revisar"],
              }}
            />
            {cur.checked
              ? `${cur.status} · revisado ${shortMonth(new Date().toISOString().slice(0, 10))}`
              : "Sin revisar"}
          </span>
        </span>
        <h3 className="m-0 font-display text-[21px] font-bold tracking-[-0.02em]">
          {cur.title}
        </h3>
        <p className="m-0 text-sm text-muted">
          {(cur.city ? cur.city + ", " : "") + provName(cur.province_id)}
        </p>
        <p className="m-0 text-[15px] leading-[1.55] text-body">
          {cur.description}
        </p>
        <p className="mt-1 text-[13px] text-muted">{cur.tema}</p>
      </article>
    </div>
  );
}
