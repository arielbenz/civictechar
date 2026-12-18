import { articuloDate } from "@/lib/articulos";
import { tipoLabel } from "@/lib/i18n";
import { INFORME_2026 as D, pct, quien } from "./informe-2026-datos";
import { Figures, NumbersTable, Section, SiteLink } from "./parts";

// Translation of informe-2026-es.tsx: if one changes, change the other.
// The numbers come from informe-2026-datos.ts, shared by both.

const lang = "en";

const PROV: Record<string, string> = {
  caba: "the City of Buenos Aires",
  "santa-fe": "Santa Fe",
  "buenos-aires": "Buenos Aires Province",
  "tierra-del-fuego": "Tierra del Fuego",
  "la-pampa": "La Pampa",
  catamarca: "Catamarca",
  salta: "Salta",
  cordoba: "Córdoba",
};

/** Topic names in English. */
const TOPIC: Record<string, string> = {
  "datos-abiertos": "open data",
  participacion: "participation",
  reclamos: "city issue reporting",
  transparencia: "transparency",
  ambiente: "environment",
  transporte: "transport",
};

const dec = (n: number) => n.toFixed(2);
const ORDINAL: Record<number, string> = {
  3: "third",
  4: "fourth",
  5: "fifth",
  6: "sixth",
};
/** "the City of Buenos Aires" → "The City of Buenos Aires", for table rows. */
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function Informe2026En() {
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
        As of {corte}, the civictech.ar directory lists {D.total} civic tech
        projects, built by {D.organizaciones} organizations and by residents
        across the country. This is our first annual report: what exists, who
        builds it, where, and how long it lasts.
      </p>
      <p>
        It is a snapshot of that day: the directory keeps growing, and today’s
        numbers are on the{" "}
        <SiteLink lang={lang} path="/estadisticas">
          Statistics
        </SiteLink>{" "}
        page.
      </p>

      <Figures
        label="Key figures"
        items={[
          { value: String(D.total), text: "projects in the directory" },
          { value: `${pct(D.vivos, D.total)}%`, text: "are still running" },
          {
            value: `${pct(gob.total, D.total)}%`,
            text: "are built by governments",
          },
          {
            value: `${D.jurisdicciones} of 24`,
            text: "provinces (including Buenos Aires City) have at least one",
          },
        ]}
      />

      <Section id="quien" title="Who builds it: the state comes first">
        <p>
          The picture of civic tech as something built by residents and
          volunteer developers is only partly true. The biggest builder is the
          state: {gob.total} of {D.total} projects ({pct(gob.total, D.total)}%)
          come from national, provincial or city governments. Residents come
          next ({vec.total}), then NGOs ({ong.total}).
        </p>
        <NumbersTable
          caption="Projects by who builds them"
          head={["Who builds it", "Projects", "Still running"]}
          rows={D.quien.map((q) => [
            tipoLabel(lang, q.tipo),
            q.total,
            `${q.vivos} (${pct(q.vivos, q.total)}%)`,
          ])}
        />
        <p>
          What the state mostly does is open data: {D.gobiernoDatosAbiertos} of
          its {gob.total} projects are{" "}
          <SiteLink lang={lang} path="/tema/datos-abiertos">
            open data
          </SiteLink>{" "}
          portals. The rest are apps to report city issues, transport apps and
          participation platforms.
        </p>
      </Section>

      <Section id="duracion" title="The hard part: NGOs keeping projects alive">
        <p>
          Of the {D.total} projects, {D.vivos} are still running and{" "}
          {D.archivados} have ended. But who builds them makes a big difference:{" "}
          {pct(gob.vivos, gob.total)}% of government projects are still running,{" "}
          {pct(vec.vivos, vec.total)}% of residents&apos; projects, and only{" "}
          {pct(ong.vivos, ong.total)}% of NGO projects ({ong.vivos} of{" "}
          {ong.total}).
        </p>
        <p>
          One possible explanation is money: many NGO projects are funded per
          project, and when the grant ends, so does the tool. There is another
          one, which does not rule out the first: NGO projects that closed left
          a trail (news stories, reports, archived sites), so we found them,
          while a city app that shuts down disappears without anyone noticing.
        </p>
        <p>
          That is why every listing shows{" "}
          <SiteLink lang={lang} path="/metodologia#estados">
            the project&apos;s status
          </SiteLink>{" "}
          and when we last checked it.
        </p>
      </Section>

      <Section
        id="donde"
        title="Where: per person, the provinces beat Buenos Aires"
      >
        <p>
          In absolute numbers, {PROV[D.masProyectos[0].id]} has the most
          projects ({D.masProyectos[0].total}), followed by{" "}
          {PROV[D.masProyectos[1].id]} ({D.masProyectos[1].total}) and{" "}
          {PROV[D.masProyectos[2].id]} ({D.masProyectos[2].total}). Another{" "}
          {D.nacionales} are national in scope.
        </p>
        <p>
          Count them per person and the map turns upside down. {PROV[t1.id]} has{" "}
          {dec(t1.cada100mil)} projects per 100,000 people, and {PROV[t2.id]}{" "}
          {dec(t2.cada100mil)}. At the other end, {PROV[pba.id]} has {pba.total}{" "}
          projects for more than 17 million people: {dec(pba.cada100mil)} per
          100,000, the lowest in the country.
        </p>
        <NumbersTable
          caption="Projects per 100,000 people (2022 census)"
          head={["Province", "Projects", "Per 100,000"]}
          rows={[...D.porHabitanteArriba, ...D.porHabitanteAbajo].map((p) => [
            cap(PROV[p.id]),
            p.total,
            dec(p.cada100mil),
          ])}
        />
        <p>
          Read this with care. The directory is built from Santa Fe, and
          projects from{" "}
          <SiteLink lang={lang} path="/provincia/buenos-aires">
            Buenos Aires Province
          </SiteLink>{" "}
          and{" "}
          <SiteLink lang={lang} path="/provincia/cordoba">
            Córdoba
          </SiteLink>{" "}
          ({dec(cba.cada100mil)} per 100,000) are probably missing. If you know
          one,{" "}
          <SiteLink lang={lang} path="/sumar">
            add it
          </SiteLink>
          . The full, up-to-date ranking is in{" "}
          <SiteLink lang={lang} path="/estadisticas">
            statistics
          </SiteLink>
          .
        </p>
        <p className="text-[15px] text-muted">
          {cap(PROV[D.capital.id])} has {dec(D.capital.cada100mil)} per 100,000:
          it has the most projects and still ranks {ORDINAL[D.capital.puesto]}{" "}
          per person.
        </p>
      </Section>

      <Section id="temas" title="What it works on">
        <p>
          The topics with the most projects are{" "}
          {D.temas.map((t, i) => (
            <span key={t.slug}>
              {i > 0 && (i === D.temas.length - 1 ? " and " : ", ")}
              <SiteLink lang={lang} path={`/tema/${t.slug}`}>
                {TOPIC[t.slug]}
              </SiteLink>{" "}
              ({t.total})
            </span>
          ))}
          .
        </p>
        <p>
          Each builder takes on something different. The state publishes data
          and opens channels for participation. NGOs keep watch: transparency,
          disinformation, tracking what was promised. And residents solve
          concrete problems in their city: when it floods, where to report an
          issue, which heritage is being lost.
        </p>
      </Section>

      <Section id="abierto" title="Open, but not that open">
        <p>
          {D.datosAbiertos} projects ({pct(D.datosAbiertos, D.total)}%) publish
          open data. Code is another story: only {D.conCodigo} (
          {pct(D.conCodigo, D.total)}%) publish it, and of the {gob.total}{" "}
          government projects, {D.gobiernoConCodigo} does. Tools paid for with
          public money that nobody else can reuse or audit.
        </p>
        <p>
          {D.buscanAyuda} projects say they are looking for help (code, design,
          data or outreach). They are flagged on the map, and{" "}
          <SiteLink lang={lang} path="/colaborar">
            here
          </SiteLink>{" "}
          are more ways to lend a hand.
        </p>
      </Section>

      <Section id="como" title="How this report was made">
        <p>
          The numbers are the directory&apos;s as of {corte}. Projects come from
          what people submit and from surveys (local press in every province,
          the national citizen science survey, the Civic Tech Field Guide, data
          portals and city apps). A person reviews each one: all but{" "}
          {D.sinRevisar} were reviewed in November and December 2026. The first
          version of this report, from December 11, counted 160 projects; we
          updated it with the ones added since. The details are in{" "}
          <SiteLink lang={lang} path="/metodologia">
            how we build the map
          </SiteLink>
          .
        </p>
        <p>
          A directory is not a census: it measures what we found, not everything
          that exists. The data is open, so anyone can redo the numbers,
          question them or go further: it is all in{" "}
          <SiteLink lang={lang} path="/datos">
            open data
          </SiteLink>
          , with how to cite it.
        </p>
      </Section>
    </>
  );
}
