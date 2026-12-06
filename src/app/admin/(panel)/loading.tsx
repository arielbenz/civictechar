/**
 * Lo que se ve al cambiar de sección mientras llegan los datos. La barra lateral queda
 * (es del layout); acá solo va el esqueleto del contenido.
 */
export default function Loading() {
  return (
    <main
      aria-busy="true"
      aria-label="Cargando"
      className="mx-auto max-w-340 animate-pulse px-8 pt-12 pb-24"
    >
      <div className="h-10 w-72 rounded-xl bg-line" />
      <div className="mt-4 h-4 w-120 max-w-full rounded-lg bg-line" />
      <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-36 rounded-3xl bg-white" />
        ))}
      </div>
    </main>
  );
}
