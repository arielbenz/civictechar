import { articuloDate } from "@/lib/articulos";
import { temaLabel } from "@/lib/i18n";
import { ANTES_DE_HACER as D, pct } from "./antes-de-hacer-tu-app-datos";
import {
  type ArticuloProps,
  Examples,
  NumbersTable,
  Section,
  SiteLink,
} from "./parts";

// La versión en inglés está en antes-de-hacer-tu-app-en.tsx: si cambia una, cambiar la otra.
// Los números salen de antes-de-hacer-tu-app-datos.ts, que comparten las dos.

const lang = "es";
const FIELD_GUIDE_2026 = "https://civictech.guide/2026%20wrapped";

export function AntesDeHacerTuAppEs({ examples }: ArticuloProps) {
  const fecha = articuloDate(lang, D.corte);
  const participacion = D.temas.find((t) => t.tema === "Participación")!;

  return (
    <>
      <p className="lead">
        Hoy una app se arma en una tarde: con un asistente de IA y un portal de
        datos abiertos, cualquiera puede tener un sitio andando antes de la
        cena. Es una buena noticia. La mala es que muchas de esas apps ya
        existían, y algunas ya se probaron y no anduvieron.
      </p>

      <Section id="tres-de-cada-cuatro" title="Tres de cada cuatro, en un año">
        <p>
          El{" "}
          <a href={FIELD_GUIDE_2026}>
            Civic Tech Field Guide, en su resumen de 2026
          </a>
          , contó que tres de cada cuatro herramientas para seguir proyectos de
          ley que registró en diez años aparecieron en los últimos doce meses.
          La mayoría las hizo gente nueva en el tema, con IA y con los datos
          abiertos del Congreso de Estados Unidos.
        </p>
        <p>
          Su diagnóstico es que muchas repiten la última década sin saber qué ya
          existe ni por qué no funcionó, y chocan contra los mismos problemas.
          Aunque la herramienta sea fácil de hacer, si no está conectada con la
          gente que la necesita, nadie la usa.
        </p>
        <p>
          En la Argentina se ve algo parecido. Lo que sigue sale de los{" "}
          {D.total} proyectos que tenía el directorio el {fecha}.
        </p>
      </Section>

      <Section
        id="votaciones"
        title="Cinco formas de ver cómo vota el Congreso"
      >
        <p>
          Si pensás hacer un sitio que muestre cómo vota cada diputado y cada
          senador, ya hay al menos cinco:
        </p>
        <Examples
          lang={lang}
          projects={examples}
          label="Herramientas para seguir las votaciones del Congreso"
        />
        <p>
          Cada una mira algo distinto: Década Votada tiene la serie más larga
          (Diputados desde 1993), ¿Cómo Votó? publica su código, DipuTracker
          simula mayorías, ArgentinaDatos ofrece los datos en una API gratuita y
          DataCP los cruza con los resultados electorales. Cuatro de las cinco
          las hicieron vecinos, por su cuenta. Ninguna sobra, pero una sexta que
          haga lo mismo le suma poco a quien la usa. Si tenés una idea para
          mejorar una de estas, escribile a quien la hace: probablemente le
          venga bien la ayuda.
        </p>
      </Section>

      <Section id="el-hueco" title="El hueco está en las provincias">
        <p>
          Donde casi no hay nada es en las legislaturas provinciales y los
          concejos deliberantes. Para la Legislatura porteña está{" "}
          <SiteLink lang={lang} path="/proyecto/en-que-anda-legiscaba">
            ¿En qué anda LegisCABA?
          </SiteLink>
          . Fuera de la Ciudad, la única herramienta del directorio que sigue
          los expedientes de una legislatura es el{" "}
          <SiteLink
            lang={lang}
            path="/proyecto/seguimiento-legislativo-catamarca"
          >
            Seguimiento Legislativo de Catamarca
          </SiteLink>
          , con casi 10.000 proyectos para buscar. Y no encontramos ninguna que
          siga a un concejo deliberante.
        </p>
        <p>
          Ahí una herramienta nueva sí cambia algo: en la mayoría de las
          provincias, saber qué se vota en la legislatura o en el concejo exige
          leer boletines y actas a mano.
        </p>
      </Section>

      <Section
        id="lo-que-se-probo"
        title="Lo que ya se probó: que la gente comente las leyes"
      >
        <p>
          Otra idea que vuelve seguido es una plataforma para que la gente
          comente los proyectos de ley antes de que se voten. También se probó:
        </p>
        <ul>
          <li>
            <SiteLink lang={lang} path="/proyecto/leyes-abiertas">
              Leyes Abiertas
            </SiteLink>
            , de la Cámara de Diputados con Democracia en Red, dejaba que los
            diputados abrieran sus proyectos a comentarios. Hoy está pausada.
          </li>
          <li>
            <SiteLink lang={lang} path="/proyecto/congreso-interactivo">
              Congreso Interactivo
            </SiteLink>{" "}
            está archivado.
          </li>
          <li>
            La{" "}
            <SiteLink
              lang={lang}
              path="/proyecto/participacion-legislatura-jujuy"
            >
              plataforma de participación de la Legislatura de Jujuy
            </SiteLink>{" "}
            sigue en línea, pero el último anteproyecto que publicó es de abril
            de 2026.
          </li>
        </ul>
        <p>
          Lo que muestran es que la tecnología no era el problema: una
          plataforma así depende de que la institución publique sus proyectos y
          lea lo que la gente escribe. Las que siguen andando son las que lleva
          la propia legislatura, como el{" "}
          <SiteLink lang={lang} path="/proyecto/foro-de-ideas-tucuman">
            Foro de Ideas
          </SiteLink>{" "}
          de Tucumán, donde quien propone una idea admitida la expone en la
          comisión. Y si lo que necesitás es el software, ya existe y es
          abierto:{" "}
          <SiteLink lang={lang} path="/proyecto/democraciaos">
            DemocraciaOS
          </SiteLink>{" "}
          sirve para consultas públicas, presupuestos participativos y
          co-creación de leyes.
        </p>
      </Section>

      <Section id="que-dura" title="Qué dura y qué no">
        <p>
          De los {D.total} proyectos del directorio, {D.vivos} siguen andando (
          {pct(D.vivos, D.total)} %). En participación son {participacion.vivos}{" "}
          de {participacion.total} (
          {pct(participacion.vivos, participacion.total)} %), por debajo del
          promedio. Los temas donde menos proyectos sobreviven son
          desinformación, seguridad, inundaciones y vivienda. Varios nacieron
          para un momento puntual (las donaciones de las inundaciones de 2015,
          los controles policiales durante las restricciones nocturnas, una
          campaña electoral) y terminaron con él.
        </p>
        <NumbersTable
          caption={`Proyectos por tema y cuántos siguen andando, al ${fecha}`}
          head={["Tema", "Proyectos", "Siguen andando", "%"]}
          rows={D.temas.map((t) => [
            temaLabel(lang, t.tema),
            t.total,
            t.vivos,
            `${pct(t.vivos, t.total)} %`,
          ])}
        />
        <p>
          Un proyecto archivado no es un fracaso: muchas veces cumplió su
          objetivo. Pero su ficha le dice a quien viene después qué se intentó y
          hasta dónde llegó.
        </p>
      </Section>

      <Section id="cinco-preguntas" title="Cinco preguntas antes de arrancar">
        <ol>
          <li>
            <strong>¿Ya existe?</strong> Buscá en{" "}
            <SiteLink lang={lang} path="/temas">
              los temas
            </SiteLink>{" "}
            y en tu provincia, y mirá también los proyectos archivados. Si
            preferís los datos, la{" "}
            <SiteLink lang={lang} path="/datos">
              API
            </SiteLink>{" "}
            filtra por tema: <code>/api/proyectos?tema=participacion</code>.
          </li>
          <li>
            <strong>¿Te podés sumar a algo que ya anda?</strong> Hoy{" "}
            {D.buscanAyuda} fichas dicen qué ayuda buscan: difusión,
            financiamiento, testeo o datos. Mejorar una herramienta que ya tiene
            usuarios suele rendir más que empezar otra.
          </li>
          <li>
            <strong>¿De dónde salen los datos?</strong> Si dependés de que un
            organismo publique, pensá qué pasa el día que deja de hacerlo.
          </li>
          <li>
            <strong>¿Quién la va a usar y cómo se va a enterar?</strong> Hablá
            con esa gente antes de programar. Una herramienta sin comunidad no
            tiene usuarios.
          </li>
          <li>
            <strong>¿Quién la mantiene dentro de un año?</strong> Si no vas a
            ser vos, publicá el código y los datos para que otro la pueda
            seguir. Hoy solo {D.conCodigo} de los {D.total} proyectos del
            directorio tienen el código abierto.
          </li>
        </ol>
      </Section>

      <Section id="si-igual" title="Si igual la hacés">
        <p>
          A veces una versión nueva es mejor que lo que había, y está bien
          hacerla. En ese caso,{" "}
          <SiteLink lang={lang} path="/sumar">
            sumala al mapa
          </SiteLink>{" "}
          para que la próxima persona la encuentre antes de empezar de cero. Y
          si un día la dejás, avisanos: una ficha archivada también le sirve a
          alguien.
        </p>
      </Section>
    </>
  );
}
