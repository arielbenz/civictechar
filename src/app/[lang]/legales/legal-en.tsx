import { CookiePrefs } from "@/components/cookie-prefs";
import { GA_SESSION_COOKIE, Lead, LegalSection, Notice } from "./legal-parts";

/**
 * English translation of the legal text. The Spanish version (legal-es.tsx) is the one that applies:
 * keep both in sync when either changes. The anchors (#privacidad, #cookies, #terminos) stay the same so links work in both languages.
 */
export function LegalEn() {
  return (
    <>
      <LegalSection id="privacidad" title="Privacy policy" first>
        <Lead>
          We collect very little data, only to make the map work and to
          understand which parts are useful. We don’t sell data or run ads.
        </Lead>

        <h3>Who is responsible</h3>
        <p>
          civictech.ar is an initiative of Ariel Benz, based in the city of
          Santa Fe, Argentina. For anything related to your data:{" "}
          <strong>hola@civictech.ar</strong>.
        </p>

        <h3>What data we collect</h3>
        <ul>
          <li>
            <strong>When you add a project:</strong> your email, the project’s
            name, link, description, province and city, topic, status and
            whether you made it. We publish everything except your email.
          </li>
          <li>
            <strong>Newsletter:</strong> your email.
          </li>
          <li>
            <strong>When you report that a project page changed:</strong> what
            you tell us, whether you’re part of the project and, if you leave
            it, your email so we can let you know when we update it. We don’t
            publish any of it: we use it to fix the page.
          </li>
          <li>
            <strong>Unsolved problems:</strong> the text and city you write. We
            don’t ask for your name.
          </li>
          <li>
            <strong>Votes and “Useful”:</strong> they’re counted without knowing
            who you are. Your browser keeps a marker so you can’t vote twice.
          </li>
          <li>
            <strong>Analytics, only if you accept:</strong> which pages you
            view, where you came from, device type and browser, and your
            approximate city. We use Google Analytics 4, which doesn’t store
            your IP address, with Google Signals turned on: if you visit while
            signed in to a Google account with ad personalization turned on,
            Google may link the visit to that account and shows us aggregated
            data (for example, age ranges and interests), never data about a
            specific person. Google may use that data under its own policy,
            including for advertising. To avoid this, decline analytics cookies
            or turn off ad personalization in your Google account. We also use
            PostHog to see how the site is used: which pages are visited and
            what gets clicked. PostHog doesn’t record the screen or store what
            you type in forms, and we never send it your personal newsletter
            links.
          </li>
        </ul>

        <h3>What we use it for</h3>
        <ul>
          <li>
            Reviewing and publishing projects, and writing to you if we have
            questions about your submission.
          </li>
          <li>Sending you the newsletter, if you subscribed.</li>
          <li>Seeing which parts of the site get used, to improve it.</li>
        </ul>
        <p>
          We process your data with your consent, as required by Argentina’s
          Personal Data Protection Law 25.326. You can withdraw it at any time.
        </p>

        <h3>Who we share it with</h3>
        <p>Only with the services we need to run the site:</p>
        <ul>
          <li>
            Hosting: Vercel Inc. Database: Neon Inc. Both store data on servers
            in the United States.
          </li>
          <li>
            Email delivery (notices, admin sign-in and newsletter): Brevo
            (Sendinblue SAS, France).
          </li>
          <li>
            Analytics: Google Analytics (Google LLC) and PostHog (PostHog Inc.,
            United States), only if you accept.
          </li>
          <li>Spam protection on forms: Cloudflare Turnstile.</li>
          <li>
            Help reviewing and translating suggested projects: Anthropic (United
            States), with its AI model Claude. We only send it the project’s
            details (name, link, description, place and topic), never your name
            or email. A person reviews what the AI suggests before anything is
            published.
          </li>
        </ul>
        <p>
          Some of these services store data on servers outside Argentina. By
          accepting, you consent to that transfer. Apart from what Google does
          with Analytics (see above), we never pass your data to anyone so they
          can sell you something.
        </p>

        <h3>How long we keep it</h3>
        <ul>
          <li>
            The email of whoever adds a project: up to 12 months after it’s
            published or rejected.
          </li>
          <li>
            The email you leave when reporting a change: up to 12 months after
            we resolve it.
          </li>
          <li>
            Newsletter emails: until you unsubscribe (there’s a link in every
            issue). If you subscribe and don’t confirm from the email we send
            you, we delete it after 30 days.
          </li>
          <li>Analytics data: 14 months, then it’s deleted automatically.</li>
        </ul>

        <h3>Your rights</h3>
        <p>
          You can ask us to see what data we have about you, and to correct,
          update or delete it. Write to hola@civictech.ar from the email you
          used. We answer access requests within 10 calendar days, and
          correction or deletion requests within 5 business days.
        </p>
        <Notice>
          The data subject has the right to access their personal data free of
          charge at intervals of no less than six months, unless a legitimate
          interest is shown, as set out in article 14, paragraph 3 of Law No.
          25.326. The AGENCY FOR ACCESS TO PUBLIC INFORMATION (Agencia de Acceso
          a la Información Pública), as the supervisory authority under Law No.
          25.326, handles complaints and claims from anyone whose rights are
          affected by a breach of the data protection rules in force.
        </Notice>

        <h3>Security, minors and changes</h3>
        <p>
          We protect data with reasonable measures: encrypted connections,
          limited access and backups. No system is foolproof; if something
          happens that affects you, we’ll let you know.
        </p>
        <p>
          The site isn’t meant for children under 13. If we change this policy,
          we update the date at the top and, if the change is significant, we
          announce it in the newsletter.
        </p>
      </LegalSection>

      <LegalSection id="cookies" title="Cookies">
        <Lead>
          Cookies are small files the site stores in your browser. We use two
          kinds: necessary ones, so the site works, and analytics ones, which
          only turn on if you say yes. Until you accept, neither Google
          Analytics nor PostHog loads.
        </Lead>

        <div className="overflow-x-auto">
          <table className="lg-tbl">
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">What it’s for</th>
                <th scope="col">Type</th>
                <th scope="col">Duration</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <code>ct_consent</code>
                </td>
                <td>Remembers what you chose in the cookie notice.</td>
                <td>Necessary</td>
                <td>6 months</td>
              </tr>
              <tr>
                <td>
                  <code>ct_votos</code>
                </td>
                <td>
                  Remembers your votes and “Useful” clicks so they aren’t
                  counted twice.
                </td>
                <td>Necessary</td>
                <td>Until you clear your browser data</td>
              </tr>
              <tr>
                <td>
                  <code>ct_theme</code>
                </td>
                <td>
                  Remembers whether you chose light or dark mode. Only saved if
                  you use the button in the header.
                </td>
                <td>Necessary</td>
                <td>Until you clear your browser data</td>
              </tr>
              <tr>
                <td>
                  <code>_ga</code>
                </td>
                <td>Google Analytics: tells visitors apart anonymously.</td>
                <td>Analytics</td>
                <td>2 years</td>
              </tr>
              <tr>
                <td>
                  <code>{GA_SESSION_COOKIE}</code>
                </td>
                <td>Google Analytics: keeps track of the visit’s session.</td>
                <td>Analytics</td>
                <td>2 years</td>
              </tr>
              <tr>
                <td>
                  <code>ph_…</code>
                </td>
                <td>
                  PostHog: tells visitors apart anonymously and keeps track of
                  the visit.
                </td>
                <td>Analytics</td>
                <td>1 year</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3>Your choice</h3>
        <CookiePrefs />
        <p className="mt-6">
          You can also delete cookies from your browser settings. If you do,
          we’ll ask you again.
        </p>
      </LegalSection>

      <LegalSection id="terminos" title="Terms of use">
        <Lead>
          By using civictech.ar you agree to these rules. There are few of them,
          and they’re reasonable.
        </Lead>

        <h3>What civictech.ar is</h3>
        <p>
          A free directory of civic tech projects in Argentina. We show what
          exists, where, and who makes it. We don’t own the projects we list or
          speak on their behalf.
        </p>

        <h3>Using the site and the API</h3>
        <p>
          You can browse, share and use the directory’s data. We ask you not to
          flood it with automated requests or try to break it. If you use the
          API, credit the source with a link to civictech.ar.
        </p>

        <h3>What you submit</h3>
        <ul>
          <li>
            What you send has to be true, and you need the right to share it.
          </li>
          <li>
            You give us free, non-exclusive permission to publish it, edit the
            wording so it’s clear, and show it on the site, in the newsletter
            and through the API.
          </li>
          <li>
            We review every submission and may decline, edit or remove it if it
            doesn’t fit what goes on the map.
          </li>
          <li>
            If you’re the author of a listed project and want something changed
            or removed, write to us and we’ll do it.
          </li>
        </ul>

        <h3>Other people’s content</h3>
        <p>
          Each project, logo and brand belongs to its authors. Part of the
          information comes from the Civic Tech Field Guide, published under a
          CC BY-NC-SA license, which it keeps. Province boundaries come from
          Natural Earth and are in the public domain.
        </p>
        <p>
          The directory’s own data is published under a{" "}
          <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">
            Creative Commons Attribution-NonCommercial-ShareAlike 4.0 (CC
            BY-NC-SA 4.0)
          </a>{" "}
          license.
        </p>

        <h3>No warranties</h3>
        <p>
          We do our best to keep the information right, but some of it may be
          outdated or wrong. That’s why each project shows its status and
          whether we reviewed it. Links lead to third-party sites we don’t
          control. To the extent the law allows, we aren’t liable for damages
          arising from using the directory’s information.
        </p>

        <h3>Changes and governing law</h3>
        <p>
          We may update these terms; the date at the top shows the latest
          version. They are governed by the laws of the Argentine Republic. Any
          dispute goes to the ordinary courts of the city of Santa Fe, without
          prejudice to the rights the law grants you.
        </p>
      </LegalSection>
    </>
  );
}
