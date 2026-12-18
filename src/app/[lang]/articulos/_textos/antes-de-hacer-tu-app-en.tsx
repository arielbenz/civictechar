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

// Translation of antes-de-hacer-tu-app-es.tsx: if one changes, change the other.
// The figures come from antes-de-hacer-tu-app-datos.ts, shared by both.

const lang = "en";
const FIELD_GUIDE_2026 = "https://civictech.guide/2026%20wrapped";

export function AntesDeHacerTuAppEn({ examples }: ArticuloProps) {
  const date = articuloDate(lang, D.corte);
  const participation = D.temas.find((t) => t.tema === "Participación")!;

  return (
    <>
      <p className="lead">
        These days an app takes an afternoon: with an AI assistant and an open
        data portal, anyone can have a site running before dinner. That is good
        news. The bad news is that many of those apps already existed, and some
        were already tried and didn&apos;t work.
      </p>

      <Section id="tres-de-cada-cuatro" title="Three out of four, in one year">
        <p>
          In its <a href={FIELD_GUIDE_2026}>2026 wrap-up</a>, the Civic Tech
          Field Guide reported that three out of four bill-tracking tools it has
          listed over ten years appeared in the last twelve months. Most were
          built by newcomers to the field, with AI and open data from the US
          Congress.
        </p>
        <p>
          Its diagnosis is that many are rerunning the last decade without
          knowing what already exists or why it didn&apos;t work, and hit the
          same problems. Even if a tool is easy to build, nobody uses it unless
          it is connected to the people who need it.
        </p>
        <p>
          Something similar is happening in Argentina. What follows comes from
          the {D.total} projects in the directory on {date}.
        </p>
      </Section>

      <Section id="votaciones" title="Five ways to see how Congress votes">
        <p>
          If you are thinking of building a site that shows how every deputy and
          senator votes, there are at least five already:
        </p>
        <Examples
          lang={lang}
          projects={examples}
          label="Tools to follow votes in Congress"
        />
        <p>
          Each one looks at something different: Década Votada has the longest
          record (the Chamber of Deputies since 1993), ¿Cómo Votó? publishes its
          code, DipuTracker simulates majorities, ArgentinaDatos offers the data
          through a free API and DataCP cross-references it with election
          results. Four of the five were built by individuals on their own. None
          is redundant, but a sixth that does the same thing adds little for the
          people using it. If you have an idea to improve one of them, write to
          whoever builds it: they will probably welcome the help.
        </p>
      </Section>

      <Section id="el-hueco" title="The gap is in the provinces">
        <p>
          Where there is almost nothing is in provincial legislatures and city
          councils. For the Buenos Aires City Legislature there is{" "}
          <SiteLink lang={lang} path="/proyecto/en-que-anda-legiscaba">
            ¿En qué anda LegisCABA?
          </SiteLink>
          . Outside the city, the only tool in the directory that follows a
          legislature&apos;s bills is{" "}
          <SiteLink
            lang={lang}
            path="/proyecto/seguimiento-legislativo-catamarca"
          >
            Seguimiento Legislativo de Catamarca
          </SiteLink>
          , with almost 10,000 searchable bills. And we found none that follows
          a city council.
        </p>
        <p>
          That is where a new tool does make a difference: in most provinces,
          knowing what the legislature or the council votes on means reading
          official bulletins and minutes by hand.
        </p>
      </Section>

      <Section
        id="lo-que-se-probo"
        title="What was already tried: letting people comment on bills"
      >
        <p>
          Another idea that keeps coming back is a platform where people comment
          on bills before they are voted on. That was tried too:
        </p>
        <ul>
          <li>
            <SiteLink lang={lang} path="/proyecto/leyes-abiertas">
              Leyes Abiertas
            </SiteLink>
            , by the Chamber of Deputies with Democracia en Red, let members
            open their bills to comments. It is now paused.
          </li>
          <li>
            <SiteLink lang={lang} path="/proyecto/congreso-interactivo">
              Congreso Interactivo
            </SiteLink>{" "}
            is archived.
          </li>
          <li>
            The{" "}
            <SiteLink
              lang={lang}
              path="/proyecto/participacion-legislatura-jujuy"
            >
              Jujuy Legislature&apos;s participation platform
            </SiteLink>{" "}
            is still online, but the latest draft bill it published is from
            April 2026.
          </li>
        </ul>
        <p>
          What they show is that technology wasn&apos;t the problem: a platform
          like this depends on the institution publishing its bills and reading
          what people write. The ones still running are run by the legislature
          itself, like Tucumán&apos;s{" "}
          <SiteLink lang={lang} path="/proyecto/foro-de-ideas-tucuman">
            Foro de Ideas
          </SiteLink>
          , where whoever proposes an accepted idea presents it to the
          committee. And if what you need is the software, it already exists and
          is open source:{" "}
          <SiteLink lang={lang} path="/proyecto/democraciaos">
            DemocraciaOS
          </SiteLink>{" "}
          handles public consultations, participatory budgeting and co-drafting
          laws.
        </p>
      </Section>

      <Section id="que-dura" title="What lasts and what doesn't">
        <p>
          Of the {D.total} projects in the directory, {D.vivos} are still
          running ({pct(D.vivos, D.total)}%). In participation it is{" "}
          {participation.vivos} out of {participation.total} (
          {pct(participation.vivos, participation.total)}%), below average. The
          topics where fewest projects survive are disinformation, safety,
          floods and housing. Several were born for a specific moment (donations
          after the 2015 floods, police checkpoints during the nighttime
          lockdown rules, an election campaign) and ended with it.
        </p>
        <NumbersTable
          caption={`Projects by topic and how many are still running, as of ${date}`}
          head={["Topic", "Projects", "Still running", "%"]}
          rows={D.temas.map((t) => [
            temaLabel(lang, t.tema),
            t.total,
            t.vivos,
            `${pct(t.vivos, t.total)}%`,
          ])}
        />
        <p>
          An archived project is not a failure: it often did what it set out to
          do. But its entry tells whoever comes next what was tried and how far
          it got.
        </p>
      </Section>

      <Section id="cinco-preguntas" title="Five questions before you start">
        <ol>
          <li>
            <strong>Does it already exist?</strong> Search{" "}
            <SiteLink lang={lang} path="/temas">
              the topics
            </SiteLink>{" "}
            and your province, and look at archived projects too. If you prefer
            data, the{" "}
            <SiteLink lang={lang} path="/datos">
              API
            </SiteLink>{" "}
            filters by topic: <code>/api/proyectos?tema=participacion</code>.
          </li>
          <li>
            <strong>Can you join something that already works?</strong> Right
            now {D.buscanAyuda} entries say what help they need: outreach,
            funding, testing or data. Improving a tool that already has users
            usually goes further than starting another one.
          </li>
          <li>
            <strong>Where does the data come from?</strong> If you depend on an
            agency publishing it, think about what happens the day it stops.
          </li>
          <li>
            <strong>Who will use it, and how will they hear about it?</strong>{" "}
            Talk to those people before writing code. A tool without a community
            has no users.
          </li>
          <li>
            <strong>Who will maintain it a year from now?</strong> If it
            won&apos;t be you, publish the code and the data so someone else can
            carry it on. Right now only {D.conCodigo} of the {D.total} projects
            in the directory have open code.
          </li>
        </ol>
      </Section>

      <Section id="si-igual" title="If you build it anyway">
        <p>
          Sometimes a new version is better than what was there, and it&apos;s
          fine to build it. In that case,{" "}
          <SiteLink lang={lang} path="/sumar">
            add it to the map
          </SiteLink>{" "}
          so the next person finds it before starting from scratch. And if you
          stop working on it one day, let us know: an archived entry is useful
          to someone too.
        </p>
      </Section>
    </>
  );
}
