import type { Tipo } from "@/lib/types";
import { type ArticuloProps, Examples, Section, SiteLink } from "./parts";

// La versión en inglés está en que-es-la-civic-tech-en.tsx: si cambia una, cambiar la otra.

/** Cómo se nombra a cada "quién lo hace" en una frase: "34 son de gobiernos". */
const QUIEN: Record<Tipo, string> = {
  Gobierno: "gobiernos",
  Vecinos: "vecinos",
  ONG: "ONG",
  Universidad: "universidades",
  "Ciencia ciudadana": "proyectos de ciencia ciudadana",
  Emprendimiento: "emprendimientos",
  "Espacio político": "espacios políticos",
};

export function QueEsLaCivicTechEs({
  total,
  alive,
  tipos,
  examples,
}: ArticuloProps) {
  const lang = "es";
  const top = tipos
    .filter((x): x is [Tipo, number] => x[0] !== null)
    .slice(0, 3)
    .map(([tipo, n]) => `${n} ${n === 1 ? "es" : "son"} de ${QUIEN[tipo]}`);

  return (
    <>
      <p className="lead">
        La civic tech, o tecnología cívica, es la tecnología que se usa para
        mejorar la vida en común: entender qué pasa en una ciudad, pedirle algo
        al Estado, controlarlo o participar en sus decisiones. Un mapa que avisa
        cuándo crece el río, un bot para sacar turnos o una app para reportar un
        bache son tecnología cívica.
      </p>

      <Section id="definicion" title="Una definición corta">
        <p>
          No hay una definición oficial, pero casi todas apuntan a lo mismo: es
          tecnología cívica la que pone la información y las herramientas
          digitales al servicio de lo público, no de un negocio. Lo que la
          distingue no es la tecnología que usa, que puede ser un mapa, una app,
          un bot o una planilla, sino para qué sirve.
        </p>
        <p>
          En este directorio usamos un criterio concreto. Un proyecto es
          tecnología cívica si:
        </p>
        <ul>
          <li>
            resuelve algo de un lugar de la Argentina (una ciudad, una provincia
            o el país entero);
          </li>
          <li>cualquiera puede usarlo o consultarlo sin pagar;</li>
          <li>se sabe quién lo hace;</li>
          <li>es una herramienta, y no un evento, un curso o una nota.</li>
        </ul>
        <p>
          El detalle está en{" "}
          <SiteLink lang={lang} path="/metodologia#que-entra">
            cómo armamos el mapa
          </SiteLink>
          .
        </p>
      </Section>

      <Section id="origen" title="De dónde viene el término">
        <p>
          La expresión <em>civic tech</em> se hizo conocida en Estados Unidos a
          principios de la década de 2010. En 2009 nació Code for America, que
          pone a programadores y diseñadores a trabajar con gobiernos locales, y
          en 2013 la Knight Foundation publicó uno de los primeros informes que
          intentaron medir el sector.
        </p>
        <p>
          Detrás había una idea anterior, la de gobierno abierto: que el Estado
          publique sus datos en formatos que cualquiera pueda usar, y que la
          gente los use para controlar y proponer. A medida que los datos se
          fueron abriendo, aparecieron vecinos, periodistas y programadores que
          los convirtieron en herramientas.
        </p>
        <p>
          En la Argentina el término convive con otros: gobierno abierto, datos
          abiertos, ciencia ciudadana. Y buena parte de lo que se hace no se
          llama a sí mismo civic tech: es un vecino que armó un mapa porque le
          hacía falta.
        </p>
      </Section>

      <Section id="quien" title="Quién la hace">
        <p>
          Cualquiera. Hoy el directorio tiene {total} proyectos
          {top.length > 0 && <>: {joinEs(top)}</>}. Algunos ejemplos:
        </p>
        <Examples
          lang={lang}
          projects={examples}
          label="Ejemplos del directorio"
        />
        <ul>
          <li>
            <strong>Vecinos.</strong> Muchas herramientas nacen de alguien que
            tenía un problema y sabía programar.{" "}
            <SiteLink lang={lang} path="/proyecto/cota-cero">
              Cota Cero
            </SiteLink>
            , en Santa Fe, traduce la altura del Paraná a un nivel de aviso para
            cada casa.
          </li>
          <li>
            <strong>Organizaciones sociales.</strong> Usan la tecnología para
            controlar y para mostrar lo que no se ve.{" "}
            <SiteLink lang={lang} path="/proyecto/caminos-de-la-villa">
              Caminos de la Villa
            </SiteLink>{" "}
            siguió obra por obra la urbanización de las villas porteñas.
          </li>
          <li>
            <strong>Universidades y ciencia.</strong>{" "}
            <SiteLink lang={lang} path="/proyecto/poblaciones">
              Poblaciones
            </SiteLink>{" "}
            permite armar mapas con datos públicos de todo el país. En la
            ciencia ciudadana, como en{" "}
            <SiteLink lang={lang} path="/proyecto/argentinat">
              ArgentiNat
            </SiteLink>
            , los datos los junta la gente.
          </li>
          <li>
            <strong>Gobiernos.</strong> También hacen tecnología cívica cuando
            abren sus datos o le simplifican los trámites a la gente, como{" "}
            <SiteLink lang={lang} path="/proyecto/boti">
              Boti
            </SiteLink>
            , el chatbot de la Ciudad de Buenos Aires.
          </li>
        </ul>
        <p>
          Las organizaciones que más proyectos tienen están en{" "}
          <SiteLink lang={lang} path="/organizaciones">
            organizaciones
          </SiteLink>
          .
        </p>
      </Section>

      <Section id="herramientas" title="Qué tipo de herramientas hay">
        <ul>
          <li>
            <strong>Mapas colaborativos:</strong> la gente marca dónde hay un
            problema (un basural, un bache, una esquina que se inunda) y el mapa
            lo hace visible.
          </li>
          <li>
            <strong>Reclamos:</strong> apps para avisarle al municipio y seguir
            el pedido. Ver{" "}
            <SiteLink lang={lang} path="/tema/reclamos">
              apps de reclamos
            </SiteLink>
            .
          </li>
          <li>
            <strong>Alertas:</strong> avisos de crecidas, del estado del aire o
            de cortes. Ver{" "}
            <SiteLink lang={lang} path="/tema/inundaciones">
              inundaciones
            </SiteLink>
            .
          </li>
          <li>
            <strong>Datos abiertos:</strong> portales y API que publican
            información pública para que otros la usen. Ver{" "}
            <SiteLink lang={lang} path="/tema/datos-abiertos">
              datos abiertos
            </SiteLink>
            .
          </li>
          <li>
            <strong>Transparencia y control:</strong> seguimiento de obras,
            presupuestos o promesas. Ver{" "}
            <SiteLink lang={lang} path="/tema/transparencia">
              transparencia
            </SiteLink>
            .
          </li>
          <li>
            <strong>Participación:</strong> presupuestos participativos,
            consultas y plataformas para proponer. Ver{" "}
            <SiteLink lang={lang} path="/tema/participacion">
              participación
            </SiteLink>
            .
          </li>
          <li>
            <strong>Ciencia ciudadana:</strong> personas que juntan datos sobre
            la biodiversidad, el clima o la salud. Ver{" "}
            <SiteLink lang={lang} path="/tema/biodiversidad">
              biodiversidad
            </SiteLink>
            .
          </li>
        </ul>
        <p>
          Todos los temas, con sus proyectos, están en{" "}
          <SiteLink lang={lang} path="/temas">
            temas
          </SiteLink>
          .
        </p>
      </Section>

      <Section
        id="diferencias"
        title="En qué se diferencia del gobierno electrónico y la govtech"
      >
        <p>
          Se las confunde seguido. El gobierno electrónico es el Estado pasando
          sus trámites a internet. La govtech son las empresas que le venden
          tecnología al Estado. La tecnología cívica puede cruzarse con las dos,
          pero pone el centro en la gente: importa menos quién la hace que para
          qué sirve, si para entender, usar o controlar lo público.
        </p>
        <p>
          Por eso en un mismo directorio conviven las apps de los municipios y
          los mapas que hacen los vecinos para controlar a esos mismos
          municipios.
        </p>
      </Section>

      <Section id="lo-dificil" title="Lo difícil: que duren">
        <p>
          La mayoría de estos proyectos se hacen con poco: un hackatón, una
          beca, horas libres. Lanzarlos es más fácil que mantenerlos. De los{" "}
          {total} proyectos del directorio, {alive} siguen andando; el resto
          está pausado, sin novedades o terminó. Por eso cada ficha muestra el
          estado del proyecto y cuándo la revisamos por última vez.
        </p>
        <p>
          Los números completos, provincia por provincia, están en{" "}
          <SiteLink lang={lang} path="/estadisticas">
            estadísticas abiertas
          </SiteLink>
          .
        </p>
      </Section>

      <Section id="sumarte" title="Cómo sumarte">
        <ul>
          <li>
            Usá las herramientas de tu ciudad: buscá tu provincia en{" "}
            <SiteLink lang={lang} path="/#mapa">
              el mapa
            </SiteLink>
            .
          </li>
          <li>
            Si conocés un proyecto que falta,{" "}
            <SiteLink lang={lang} path="/sumar">
              sumalo
            </SiteLink>
            .
          </li>
          <li>
            Si sabés programar, diseñar o escribir,{" "}
            <SiteLink lang={lang} path="/colaborar">
              podés dar una mano
            </SiteLink>
            .
          </li>
          <li>
            Si investigás o hacés periodismo, el directorio entero es un{" "}
            <SiteLink lang={lang} path="/datos">
              dato abierto
            </SiteLink>
            .
          </li>
        </ul>
      </Section>
    </>
  );
}

/** "a, b y c" */
function joinEs(items: string[]) {
  return items.length < 2
    ? items.join("")
    : `${items.slice(0, -1).join(", ")} y ${items[items.length - 1]}`;
}
