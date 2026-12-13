import type { Metadata } from "next";
import localFont from "next/font/local";
import { notFound } from "next/navigation";
import { CookieConsent } from "@/components/cookie-consent";
import { I18nProvider } from "@/components/i18n-provider";
import { HTML_LANG, LANGS, OG_LOCALE, getDict, isLang } from "@/lib/i18n";
import { getOgVersion } from "@/lib/data";
import { SITE, SITE_NAME, ogImageUrl, rootOpenGraph } from "@/lib/seo";
import "../globals.css";

// Antes de pintar: si la persona eligió un tema con el botón del header, lo aplicamos ya (sin parpadeo).
const THEME_SCRIPT = `try{var t=localStorage.getItem("ct_theme");if(t==="dark"||t==="light")document.documentElement.classList.add(t)}catch(e){}`;

// Fuentes alojadas en el sitio: no hay pedidos a Google Fonts (mejor para la privacidad).
const inter = localFont({
  src: "../fonts/inter-latin-wght-normal.woff2",
  variable: "--font-inter",
  weight: "100 900",
});
const grotesk = localFont({
  src: "../fonts/space-grotesk-latin-wght-normal.woff2",
  variable: "--font-grotesk",
  weight: "300 700",
});

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  const l = isLang(lang) ? lang : "es";
  const t = getDict(l);
  return {
    metadataBase: new URL(SITE),
    title: { default: t.meta.homeTitle, template: "%s · civictech.ar" },
    description: t.meta.homeDescription,
    // Para las páginas sin `pageMeta`: la misma imagen principal, versionada (ver `ogVersion`).
    openGraph: {
      ...rootOpenGraph,
      locale: OG_LOCALE[l],
      images: [
        {
          url: ogImageUrl(await getOgVersion(), l),
          width: 1200,
          height: 630,
          alt: SITE_NAME,
        },
      ],
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <html
      lang={HTML_LANG[lang]}
      className={`${inter.variable} ${grotesk.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-surface text-ink">
        <I18nProvider lang={lang}>
          {/* Primer elemento del Tab: salta el header. Cada página pone id="contenido" en su <main id="contenido">. */}
          <a href="#contenido" className="skip-link">
            {getDict(lang).header.skip}
          </a>
          {/* El aviso de cookies va acá, antes de la página (se ve abajo, es fixed): con el teclado es lo
              segundo que se encuentra. Al final del documento quedaba a unas 200 paradas de Tab. */}
          <CookieConsent />
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
