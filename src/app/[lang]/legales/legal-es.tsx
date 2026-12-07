import { CookiePrefs } from "@/components/cookie-prefs";
import { GA_SESSION_COOKIE, Lead, LegalSection, Notice } from "./legal-parts";

/** Texto legal en castellano: es la versión que vale. */
export function LegalEs() {
  return (
    <>
      <LegalSection id="privacidad" title="Política de privacidad" first>
        <Lead>
          Juntamos pocos datos, solo para que el mapa funcione y para entender
          qué partes sirven. No vendemos datos ni hacemos publicidad.
        </Lead>

        <h3>Quién es responsable</h3>
        <p>
          civictech.ar es una iniciativa de Ariel Benz, de la ciudad de Santa
          Fe. Para cualquier tema de datos: <strong>hola@civictech.ar</strong>.
        </p>

        <h3>Qué datos juntamos</h3>
        <ul>
          <li>
            <strong>Cuando sumás un proyecto:</strong> tu email, el nombre del
            proyecto, el link, la descripción, provincia y ciudad, el tema, el
            estado y si lo hiciste vos. Publicamos todo menos tu email.
          </li>
          <li>
            <strong>Newsletter:</strong> tu email.
          </li>
          <li>
            <strong>Cuando avisás que una ficha cambió:</strong> lo que nos
            contás, si sos parte del proyecto y, si lo dejás, tu email para
            avisarte cuando la actualicemos. No publicamos nada de eso: lo
            usamos para corregir la ficha.
          </li>
          <li>
            <strong>Problemas sin resolver:</strong> el texto y la ciudad que
            escribís. No pedimos tu nombre.
          </li>
          <li>
            <strong>Votos y “Me sirvió”:</strong> se cuentan sin saber quién
            sos. Tu navegador guarda una marca para que no votes dos veces.
          </li>
          <li>
            <strong>Analítica, solo si aceptás:</strong> qué páginas mirás, de
            dónde llegaste, tipo de dispositivo y navegador, y la ciudad
            aproximada. Usamos Google Analytics 4, que no guarda tu dirección
            IP, con Google Signals activado: si entrás con una cuenta de Google
            que tiene la personalización de anuncios activada, Google puede
            vincular la visita a esa cuenta y nos muestra datos agregados (por
            ejemplo, rangos de edad e intereses), nunca de una persona en
            particular. Google puede usar esos datos según su propia política,
            también para publicidad. Para evitarlo, rechazá las cookies de
            analítica o desactivá la personalización de anuncios en tu cuenta de
            Google. También usamos PostHog para ver cómo se usa el sitio: qué
            páginas se visitan y en qué se hace clic. PostHog no graba la
            pantalla ni guarda lo que escribís en los formularios, y nunca le
            mandamos los links personales del newsletter.
          </li>
        </ul>

        <h3>Para qué los usamos</h3>
        <ul>
          <li>
            Revisar y publicar los proyectos, y escribirte si hay dudas sobre tu
            envío.
          </li>
          <li>Mandarte el newsletter, si te suscribiste.</li>
          <li>Ver qué partes del sitio se usan y cuáles no, para mejorarlo.</li>
        </ul>
        <p>
          Tratamos tus datos con tu consentimiento, como pide la Ley 25.326 de
          Protección de Datos Personales. Podés retirarlo cuando quieras.
        </p>

        <h3>Con quién los compartimos</h3>
        <p>
          Solo con los servicios que necesitamos para que el sitio funcione:
        </p>
        <ul>
          <li>
            Alojamiento del sitio: Vercel Inc. Base de datos: Neon Inc. Los dos
            guardan los datos en servidores de Estados Unidos.
          </li>
          <li>
            Envío de mails (avisos, acceso al panel y newsletter): Brevo
            (Sendinblue SAS, Francia).
          </li>
          <li>
            Analítica: Google Analytics (Google LLC) y PostHog (PostHog Inc.,
            Estados Unidos), solo si la aceptás.
          </li>
          <li>
            Protección contra spam en los formularios: Cloudflare Turnstile.
          </li>
          <li>
            Ayuda para revisar y traducir los proyectos sugeridos: Anthropic
            (Estados Unidos), con su modelo de IA Claude. Solo le mandamos los
            datos del proyecto (nombre, link, descripción, lugar y tema), nunca
            tu nombre ni tu email. Lo que propone la IA lo revisa una persona
            antes de publicarlo.
          </li>
        </ul>
        <p>
          Algunos de estos servicios guardan datos en servidores fuera de la
          Argentina. Al aceptar, consentís esa transferencia. Salvo lo que hace
          Google con Analytics (ver arriba), nunca le pasamos tus datos a nadie
          para que te venda algo.
        </p>

        <h3>Cuánto tiempo los guardamos</h3>
        <ul>
          <li>
            El email de quien suma un proyecto: hasta 12 meses después de
            publicarlo o rechazarlo.
          </li>
          <li>
            El email que dejás al avisar que una ficha cambió: hasta 12 meses
            después de que lo resolvamos.
          </li>
          <li>
            El email del newsletter: hasta que te des de baja (hay un link en
            cada envío). Si te suscribís y no confirmás desde el mail que te
            llega, lo borramos a los 30 días.
          </li>
          <li>Los datos de analítica: 14 meses, después se borran solos.</li>
        </ul>

        <h3>Tus derechos</h3>
        <p>
          Podés pedirnos ver qué datos tuyos tenemos, corregirlos, actualizarlos
          o borrarlos. Escribinos a hola@civictech.ar desde el email que usaste.
          Respondemos los pedidos de acceso dentro de los 10 días corridos y los
          de corrección o borrado dentro de los 5 días hábiles.
        </p>
        <Notice>
          El titular de los datos personales tiene la facultad de ejercer el
          derecho de acceso a los mismos en forma gratuita a intervalos no
          inferiores a seis meses, salvo que se acredite un interés legítimo al
          efecto conforme lo establecido en el artículo 14, inciso 3 de la Ley
          N° 25.326. La AGENCIA DE ACCESO A LA INFORMACIÓN PÚBLICA, en su
          carácter de Órgano de Control de la Ley N° 25.326, tiene la atribución
          de atender las denuncias y reclamos que interpongan quienes resulten
          afectados en sus derechos por incumplimiento de las normas vigentes en
          materia de protección de datos personales.
        </Notice>

        <h3>Seguridad, menores y cambios</h3>
        <p>
          Cuidamos los datos con medidas razonables: conexión cifrada, accesos
          limitados y copias de seguridad. Ningún sistema es infalible; si pasa
          algo que te afecte, te avisamos.
        </p>
        <p>
          El sitio no está pensado para menores de 13 años. Si cambiamos esta
          política, actualizamos la fecha de arriba y, si el cambio es
          importante, avisamos en el newsletter.
        </p>
      </LegalSection>

      <LegalSection id="cookies" title="Cookies">
        <Lead>
          Las cookies son archivitos que el sitio guarda en tu navegador. Usamos
          dos tipos: las necesarias, para que el sitio funcione, y las de
          analítica, que solo se activan si decís que sí. Mientras no aceptes,
          no se cargan ni Google Analytics ni PostHog.
        </Lead>

        <div className="overflow-x-auto">
          <table className="lg-tbl">
            <thead>
              <tr>
                <th scope="col">Nombre</th>
                <th scope="col">Para qué</th>
                <th scope="col">Tipo</th>
                <th scope="col">Duración</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <code>ct_consent</code>
                </td>
                <td>Recuerda qué elegiste en el aviso de cookies.</td>
                <td>Necesaria</td>
                <td>6 meses</td>
              </tr>
              <tr>
                <td>
                  <code>ct_votos</code>
                </td>
                <td>
                  Recuerda tus votos y “Me sirvió” para que no se cuenten dos
                  veces.
                </td>
                <td>Necesaria</td>
                <td>Hasta que borres los datos del navegador</td>
              </tr>
              <tr>
                <td>
                  <code>ct_theme</code>
                </td>
                <td>
                  Recuerda si elegiste modo claro u oscuro. Solo se guarda si
                  usás el botón del encabezado.
                </td>
                <td>Necesaria</td>
                <td>Hasta que borres los datos del navegador</td>
              </tr>
              <tr>
                <td>
                  <code>_ga</code>
                </td>
                <td>
                  Google Analytics: distingue visitantes de forma anónima.
                </td>
                <td>Analítica</td>
                <td>2 años</td>
              </tr>
              <tr>
                <td>
                  <code>{GA_SESSION_COOKIE}</code>
                </td>
                <td>Google Analytics: mantiene la sesión de la visita.</td>
                <td>Analítica</td>
                <td>2 años</td>
              </tr>
              <tr>
                <td>
                  <code>ph_…</code>
                </td>
                <td>
                  PostHog: distingue visitantes de forma anónima y mantiene la
                  sesión de la visita.
                </td>
                <td>Analítica</td>
                <td>1 año</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3>Tu elección</h3>
        <CookiePrefs />
        <p className="mt-6">
          También podés borrar las cookies desde la configuración de tu
          navegador. Si lo hacés, te vamos a volver a preguntar.
        </p>
      </LegalSection>

      <LegalSection id="terminos" title="Términos de uso">
        <Lead>
          Al usar civictech.ar aceptás estas reglas. Son pocas y razonables.
        </Lead>

        <h3>Qué es civictech.ar</h3>
        <p>
          Un directorio gratuito de proyectos de tecnología cívica de la
          Argentina. Mostramos qué existe, dónde y quién lo hace. No somos
          dueños de los proyectos que listamos ni hablamos en su nombre.
        </p>

        <h3>Usar el sitio y la API</h3>
        <p>
          Podés navegar, compartir y usar los datos del directorio. Pedimos que
          no lo satures con pedidos automáticos ni intentes romperlo. Si usás la
          API, citá la fuente con un link a civictech.ar.
        </p>

        <h3>Lo que sumás vos</h3>
        <ul>
          <li>
            Lo que mandás tiene que ser cierto, y tenés que tener derecho a
            compartirlo.
          </li>
          <li>
            Nos das permiso, gratis y sin exclusividad, para publicarlo,
            corregir la redacción para que se entienda y mostrarlo en el sitio,
            el newsletter y la API.
          </li>
          <li>
            Revisamos cada envío y podemos no publicarlo, editarlo o sacarlo si
            no cumple con lo que entra en el mapa.
          </li>
          <li>
            Si sos autor de un proyecto listado y querés cambiar algo o que lo
            saquemos, escribinos y lo hacemos.
          </li>
        </ul>

        <h3>Contenido de otros</h3>
        <p>
          Cada proyecto, logo y marca es de sus autores. Parte de la información
          viene del Civic Tech Field Guide, que se publica bajo licencia CC
          BY-NC-SA y mantiene esa licencia. Los límites provinciales son de
          Natural Earth, de dominio público.
        </p>
        <p>
          Los datos propios del directorio se publican bajo licencia{" "}
          <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es">
            Creative Commons Atribución-NoComercial-CompartirIgual 4.0 (CC
            BY-NC-SA 4.0)
          </a>
          .
        </p>

        <h3>Sin garantías</h3>
        <p>
          Hacemos lo posible para que la información esté bien, pero puede haber
          datos viejos o errores. Por eso cada proyecto muestra su estado y si
          lo revisamos. Los links llevan a sitios de terceros que no
          controlamos. En la medida en que la ley lo permita, no respondemos por
          daños que surjan de usar la información del directorio.
        </p>

        <h3>Cambios y ley aplicable</h3>
        <p>
          Podemos actualizar estos términos; la fecha de arriba indica la última
          versión. Rigen las leyes de la República Argentina. Ante un conflicto,
          intervienen los tribunales ordinarios de la ciudad de Santa Fe, sin
          perjuicio de los derechos que la ley te reconozca.
        </p>
      </LegalSection>
    </>
  );
}
