import type { Tipo } from "@/lib/types";
import { type ArticuloProps, Examples, Section, SiteLink } from "./parts";

// Translation of que-es-la-civic-tech-es.tsx: if one changes, change the other.

/** How each "who builds it" reads in a sentence: "34 by governments". */
const WHO: Record<Tipo, string> = {
  Gobierno: "governments",
  Vecinos: "residents",
  ONG: "NGOs",
  Universidad: "universities",
  "Ciencia ciudadana": "citizen science groups",
  Emprendimiento: "startups",
  "Espacio político": "political groups",
};

export function QueEsLaCivicTechEn({
  total,
  alive,
  tipos,
  examples,
}: ArticuloProps) {
  const lang = "en";
  const top = tipos
    .filter((x): x is [Tipo, number] => x[0] !== null)
    .slice(0, 3)
    .map(([tipo, n]) => `${n} by ${WHO[tipo]}`);

  return (
    <>
      <p className="lead">
        Civic tech is technology used to improve life in common: understanding
        what happens in a city, asking the government for something, holding it
        to account or taking part in its decisions. A map that warns when the
        river is rising, a bot to book appointments or an app to report a
        pothole are all civic tech.
      </p>

      <Section id="definicion" title="A short definition">
        <p>
          There is no official definition, but most point the same way: civic
          tech puts information and digital tools at the service of public life,
          not of a business. What sets it apart is not the technology it uses,
          which may be a map, an app, a bot or a spreadsheet, but what it is
          for.
        </p>
        <p>This directory uses a concrete rule. A project is civic tech if:</p>
        <ul>
          <li>
            it solves something in a place in Argentina (a city, a province or
            the whole country);
          </li>
          <li>anyone can use it or look it up for free;</li>
          <li>we know who builds it;</li>
          <li>it is a tool, not an event, a course or a news story.</li>
        </ul>
        <p>
          The details are in{" "}
          <SiteLink lang={lang} path="/metodologia#que-entra">
            how we build the map
          </SiteLink>
          .
        </p>
      </Section>

      <Section id="origen" title="Where the term comes from">
        <p>
          The term <em>civic tech</em> became popular in the United States in
          the early 2010s. Code for America, which puts developers and designers
          to work with local governments, was founded in 2009, and in 2013 the
          Knight Foundation published one of the first reports that tried to
          measure the field.
        </p>
        <p>
          Behind it was an older idea, open government: that the state should
          publish its data in formats anyone can use, and that people should use
          it to hold it to account and make proposals. As data opened up,
          residents, journalists and developers started turning it into tools.
        </p>
        <p>
          In Argentina the term lives alongside others: open government, open
          data, citizen science. And much of what gets built does not call
          itself civic tech at all: it is a resident who built a map because
          they needed one.
        </p>
      </Section>

      <Section id="quien" title="Who builds it">
        <p>
          Anyone. The directory lists {total} projects today
          {top.length > 0 && <>: {joinEn(top)}</>}. Some examples:
        </p>
        <Examples
          lang={lang}
          projects={examples}
          label="Examples from the directory"
        />
        <ul>
          <li>
            <strong>Residents.</strong> Many tools start with someone who had a
            problem and knew how to code.{" "}
            <SiteLink lang={lang} path="/proyecto/cota-cero">
              Cota Cero
            </SiteLink>
            , in Santa Fe, turns the level of the Paraná river into a warning
            level for each home.
          </li>
          <li>
            <strong>Civil society.</strong> NGOs use technology to hold
            governments to account and to show what is hidden.{" "}
            <SiteLink lang={lang} path="/proyecto/caminos-de-la-villa">
              Caminos de la Villa
            </SiteLink>{" "}
            tracked, project by project, the upgrading of Buenos Aires&apos;
            informal settlements.
          </li>
          <li>
            <strong>Universities and science.</strong>{" "}
            <SiteLink lang={lang} path="/proyecto/poblaciones">
              Poblaciones
            </SiteLink>{" "}
            lets anyone build maps with public data from across the country. In
            citizen science, as in{" "}
            <SiteLink lang={lang} path="/proyecto/argentinat">
              ArgentiNat
            </SiteLink>
            , people collect the data themselves.
          </li>
          <li>
            <strong>Governments.</strong> They build civic tech too when they
            open their data or make dealing with them simpler, like{" "}
            <SiteLink lang={lang} path="/proyecto/boti">
              Boti
            </SiteLink>
            , the City of Buenos Aires chatbot.
          </li>
        </ul>
        <p>
          The organizations with the most projects are listed in{" "}
          <SiteLink lang={lang} path="/organizaciones">
            organizations
          </SiteLink>
          .
        </p>
      </Section>

      <Section id="herramientas" title="What kinds of tools there are">
        <ul>
          <li>
            <strong>Collaborative maps:</strong> people mark where there is a
            problem (an illegal dump, a pothole, a corner that floods) and the
            map makes it visible.
          </li>
          <li>
            <strong>Reporting:</strong> apps to tell the city about an issue and
            follow up on it. See{" "}
            <SiteLink lang={lang} path="/tema/reclamos">
              apps to report city issues
            </SiteLink>
            .
          </li>
          <li>
            <strong>Alerts:</strong> warnings about floods, air quality or
            outages. See{" "}
            <SiteLink lang={lang} path="/tema/inundaciones">
              floods
            </SiteLink>
            .
          </li>
          <li>
            <strong>Open data:</strong> portals and APIs that publish public
            information for others to use. See{" "}
            <SiteLink lang={lang} path="/tema/datos-abiertos">
              open data
            </SiteLink>
            .
          </li>
          <li>
            <strong>Transparency and oversight:</strong> tracking public works,
            budgets or promises. See{" "}
            <SiteLink lang={lang} path="/tema/transparencia">
              transparency
            </SiteLink>
            .
          </li>
          <li>
            <strong>Participation:</strong> participatory budgets, public
            consultations and platforms to make proposals. See{" "}
            <SiteLink lang={lang} path="/tema/participacion">
              participation
            </SiteLink>
            .
          </li>
          <li>
            <strong>Citizen science:</strong> people collecting data on
            biodiversity, climate or health. See{" "}
            <SiteLink lang={lang} path="/tema/biodiversidad">
              biodiversity
            </SiteLink>
            .
          </li>
        </ul>
        <p>
          Every topic, with its projects, is in{" "}
          <SiteLink lang={lang} path="/temas">
            topics
          </SiteLink>
          .
        </p>
      </Section>

      <Section
        id="diferencias"
        title="How it differs from e-government and govtech"
      >
        <p>
          They are often confused. E-government is the state moving its
          paperwork online. Govtech is companies selling technology to the
          state. Civic tech can overlap with both, but it puts people at the
          center: who builds it matters less than what it is for, whether that
          is understanding, using or overseeing public life.
        </p>
        <p>
          That is why the same directory lists city apps alongside maps that
          residents build to keep an eye on those same cities.
        </p>
      </Section>

      <Section id="lo-dificil" title="The hard part: keeping them alive">
        <p>
          Most of these projects run on very little: a hackathon, a grant, spare
          time. Launching them is easier than keeping them going. Of the {total}{" "}
          projects in the directory, {alive} are still running; the rest are
          paused, quiet or finished. That is why every listing shows the
          project&apos;s status and when we last checked it.
        </p>
        <p>
          The full numbers, province by province, are in{" "}
          <SiteLink lang={lang} path="/estadisticas">
            open statistics
          </SiteLink>
          .
        </p>
      </Section>

      <Section id="sumarte" title="How to get involved">
        <ul>
          <li>
            Use the tools in your city: find your province on{" "}
            <SiteLink lang={lang} path="/#mapa">
              the map
            </SiteLink>
            .
          </li>
          <li>
            If you know a project that is missing,{" "}
            <SiteLink lang={lang} path="/sumar">
              add it
            </SiteLink>
            .
          </li>
          <li>
            If you can code, design or write,{" "}
            <SiteLink lang={lang} path="/colaborar">
              you can lend a hand
            </SiteLink>
            .
          </li>
          <li>
            If you do research or journalism, the whole directory is{" "}
            <SiteLink lang={lang} path="/datos">
              open data
            </SiteLink>
            .
          </li>
        </ul>
      </Section>
    </>
  );
}

/** "a, b and c" */
function joinEn(items: string[]) {
  return items.length < 2
    ? items.join("")
    : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}
