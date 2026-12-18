import { articuloDate } from "@/lib/articulos";
import { tipoLabel } from "@/lib/i18n";
import { INFORME_2026 as D, pct, quien } from "./informe-2026-datos";
import { Figures, NumbersTable, Section, SiteLink } from "./parts";

// La versión en inglés está en informe-2026-en.tsx: si cambia una, cambiar la otra.
// Los números salen de informe-2026-datos.ts, que comparten las dos.

const lang = "es";

const PROV: Record<string, string> = {
  caba: "Ciudad de Buenos Aires",
  "santa-fe": "Santa Fe",
  "buenos-aires": "Provincia de Buenos Aires",
  "tierra-del-fuego": "Tierra del Fuego",
  "la-pampa": "La Pampa",
  catamarca: "Catamarca",
  salta: "Salta",
  cordoba: "Córdoba",
};

/** 1.62 → "1,62" */
const dec = (n: number) => n.toFixed(2).replace(".", ",");
const ORDINAL: Record<number, string> = {
  3: "tercera",
  4: "cuarta",
  5: "quinta",
  6: "sexta",
};

export function Informe2026Es() {
  const gob = quien("Gobierno");
  const ong = quien("ONG");
  const vec = quien("Vecinos");
  const [t1, t2] = D.porHabitanteArriba;
  const corte = articuloDate(lang, D.corte);
  const pba = D.porHabitanteAbajo[2];
  const cba = D.porHabitanteAbajo[1];

  return (
    <>
      <p className="lead">
        Al {corte}, el directorio de civictech.ar reúne {D.total} proyectos de
        tecnología cívica, hechos por {D.organizaciones} organizaciones y por
        vecinos de todo el país. Este es el primer informe anual: qué hay, quién
        lo hace, dónde y cuánto dura.
      </p>
      <p>
        Es una foto de ese día: el directorio sigue creciendo, y los números de
        hoy están en{" "}
        <SiteLink lang={lang} path="/estadisticas">
          Estadísticas
        </SiteLink>
        .
      </p>

      <Figures
        label="Los números principales"
        items={[
          { value: String(D.total), text: "proyectos en el directorio" },
          {
            value: `${pct(D.vivos, D.total)} %`,
            text: "siguen andando",
          },
          {
            value: `${pct(gob.total, D.total)} %`,
            text: "los hacen gobiernos",
          },
          {
            value: `${D.jurisdicciones} de 24`,
            text: "provincias (con CABA) tienen al menos uno",
          },
        ]}
      />

      <Section id="quien" title="Quién la hace: el Estado, primero">
        <p>
          La imagen de la tecnología cívica como algo de vecinos y programadores
          voluntarios es cierta solo en parte. El que más proyectos tiene es el
          Estado: {gob.total} de {D.total} ({pct(gob.total, D.total)} %) son de
          gobiernos nacionales, provinciales o municipales. Detrás vienen los
          vecinos ({vec.total}) y las ONG ({ong.total}).
        </p>
        <NumbersTable
          caption="Proyectos según quién los hace"
          head={["Quién lo hace", "Proyectos", "Siguen andando"]}
          rows={D.quien.map((q) => [
            tipoLabel(lang, q.tipo),
            q.total,
            `${q.vivos} (${pct(q.vivos, q.total)} %)`,
          ])}
        />
        <p>
          Lo que hace el Estado es, sobre todo, abrir datos:{" "}
          {D.gobiernoDatosAbiertos} de sus {gob.total} proyectos son portales de{" "}
          <SiteLink lang={lang} path="/tema/datos-abiertos">
            datos abiertos
          </SiteLink>
          . El resto son apps de reclamos, de transporte y plataformas de
          participación.
        </p>
      </Section>

      <Section
        id="duracion"
        title="Lo difícil: que las ONG sostengan sus proyectos"
      >
        <p>
          De los {D.total} proyectos, {D.vivos} siguen andando y {D.archivados}{" "}
          ya terminaron. Pero la diferencia entre quién los hace es grande: de
          los proyectos de gobiernos sigue andando el{" "}
          {pct(gob.vivos, gob.total)} %; de los de vecinos, el{" "}
          {pct(vec.vivos, vec.total)} %; y de los de ONG, apenas el{" "}
          {pct(ong.vivos, ong.total)} % ({ong.vivos} de {ong.total}).
        </p>
        <p>
          Una explicación posible es la plata: muchos proyectos de ONG se
          financian por proyecto, y cuando se termina el subsidio se termina la
          herramienta. Hay otra, que no la descarta: los proyectos de ONG que
          cerraron dejaron rastro (notas, informes, sitios archivados) y por eso
          los encontramos, mientras que una app municipal que se apaga
          desaparece sin que nadie lo cuente.
        </p>
        <p>
          Por eso cada ficha dice{" "}
          <SiteLink lang={lang} path="/metodologia#estados">
            en qué estado está el proyecto
          </SiteLink>{" "}
          y cuándo la revisamos.
        </p>
      </Section>

      <Section
        id="donde"
        title="Dónde: por habitante, el interior le gana a Buenos Aires"
      >
        <p>
          En números absolutos, la que más proyectos tiene es la{" "}
          {PROV[D.masProyectos[0].id]} ({D.masProyectos[0].total}), seguida por{" "}
          {PROV[D.masProyectos[1].id]} ({D.masProyectos[1].total}) y la{" "}
          {PROV[D.masProyectos[2].id]} ({D.masProyectos[2].total}). Otros{" "}
          {D.nacionales} tienen alcance nacional.
        </p>
        <p>
          Pero si se cuentan por habitante, el mapa se da vuelta. {PROV[t1.id]}{" "}
          tiene {dec(t1.cada100mil)} proyectos cada 100 mil habitantes, y{" "}
          {PROV[t2.id]}, {dec(t2.cada100mil)}. En el otro extremo, la{" "}
          {PROV[pba.id]} tiene {pba.total} proyectos para más de 17 millones de
          personas: {dec(pba.cada100mil)} cada 100 mil, el último lugar.
        </p>
        <NumbersTable
          caption="Proyectos cada 100 mil habitantes (Censo 2022)"
          head={["Provincia", "Proyectos", "Cada 100 mil"]}
          rows={[...D.porHabitanteArriba, ...D.porHabitanteAbajo].map((p) => [
            PROV[p.id],
            p.total,
            dec(p.cada100mil),
          ])}
        />
        <p>
          Hay que leer esto con cuidado. El directorio se arma desde Santa Fe, y
          es probable que falten proyectos de la{" "}
          <SiteLink lang={lang} path="/provincia/buenos-aires">
            Provincia de Buenos Aires
          </SiteLink>{" "}
          y de{" "}
          <SiteLink lang={lang} path="/provincia/cordoba">
            Córdoba
          </SiteLink>{" "}
          ({dec(cba.cada100mil)} cada 100 mil). Si conocés alguno,{" "}
          <SiteLink lang={lang} path="/sumar">
            sumalo
          </SiteLink>
          . El ranking completo y al día está en{" "}
          <SiteLink lang={lang} path="/estadisticas">
            estadísticas
          </SiteLink>
          .
        </p>
        <p className="text-[15px] text-muted">
          La {PROV[D.capital.id]} tiene {dec(D.capital.cada100mil)} cada 100
          mil: es la que más proyectos tiene y, aun así, queda{" "}
          {ORDINAL[D.capital.puesto]} por habitante.
        </p>
      </Section>

      <Section id="temas" title="De qué se ocupa">
        <p>
          Los temas con más proyectos son{" "}
          {D.temas.map((t, i) => (
            <span key={t.slug}>
              {i > 0 && (i === D.temas.length - 1 ? " y " : ", ")}
              <SiteLink lang={lang} path={`/tema/${t.slug}`}>
                {t.tema.toLowerCase()}
              </SiteLink>{" "}
              ({t.total})
            </span>
          ))}
          .
        </p>
        <p>
          Cada uno se ocupa de algo distinto. El Estado publica datos y abre
          canales de participación. Las ONG controlan: transparencia,
          desinformación, seguimiento de lo que se promete. Y los vecinos
          resuelven problemas concretos de su ciudad: cuándo se inunda, dónde
          reclamar, qué patrimonio se está perdiendo.
        </p>
      </Section>

      <Section id="abierto" title="Abierto, pero no tanto">
        <p>
          {D.datosAbiertos} proyectos ({pct(D.datosAbiertos, D.total)} %)
          publican datos abiertos. El código es otra historia: solo{" "}
          {D.conCodigo} ({pct(D.conCodigo, D.total)} %) lo publican, y de los{" "}
          {gob.total} proyectos de gobiernos, lo hace {D.gobiernoConCodigo}.
          Herramientas pagadas con plata pública que nadie más puede reusar ni
          revisar.
        </p>
        <p>
          {D.buscanAyuda} proyectos dicen que buscan ayuda (programación,
          diseño, datos o difusión). Están marcados en el mapa, y{" "}
          <SiteLink lang={lang} path="/colaborar">
            acá
          </SiteLink>{" "}
          hay más formas de dar una mano.
        </p>
      </Section>

      <Section id="como" title="Cómo se hizo este informe">
        <p>
          Los números son los del directorio el {corte}. Los proyectos salen de
          lo que suma la gente y de relevamientos (prensa de cada provincia, el
          mapeo nacional de ciencia ciudadana, el Civic Tech Field Guide,
          portales de datos y apps municipales). Cada uno lo revisa una persona:
          todos, salvo {D.sinRevisar}, se revisaron entre noviembre y diciembre
          de 2026. La primera versión de este informe, del 11 de diciembre,
          contaba 160 proyectos; la actualizamos con los que se sumaron desde
          entonces. El detalle está en{" "}
          <SiteLink lang={lang} path="/metodologia">
            cómo armamos el mapa
          </SiteLink>
          .
        </p>
        <p>
          Un directorio no es un censo: mide lo que encontramos, no todo lo que
          existe. Los datos son abiertos, así que cualquiera puede rehacer las
          cuentas, discutirlas o ir más lejos: están en{" "}
          <SiteLink lang={lang} path="/datos">
            datos abiertos
          </SiteLink>
          , con la forma de citarlos.
        </p>
      </Section>
    </>
  );
}
