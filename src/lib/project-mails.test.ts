import { describe, expect, it } from "vitest";
import { publishedMail, rejectedMail, type Submission } from "./project-mails";

const SITE = "https://civictech.ar";
const sub: Submission = {
  name: "Ana",
  project: "Mapa de Rosario",
  slug: "mapa-rosario",
  place: "Santa Fe",
  role: "autor",
};

describe("publishedMail", () => {
  it("en castellano: ficha, cabecera, compartir e insignia", () => {
    const m = publishedMail(sub, "es", SITE);
    expect(m.subject).toBe("Ya está Mapa de Rosario en civictech.ar");
    expect(m.html).toContain(
      `src="${SITE}/es/proyecto/mapa-rosario/opengraph-image"`,
    );
    expect(m.html).toContain(`href="${SITE}/proyecto/mapa-rosario"`);
    expect(m.html).toContain(`${SITE}/proyecto/mapa-rosario#insignia`);
    expect(m.html).toContain("https://x.com/intent/post?text=");
    expect(m.html).toContain("¿Querés mostrarlo en tu sitio?");
    expect(m.text).toContain("¡Hola Ana!");
    expect(m.text).toContain(`Ver la ficha: ${SITE}/proyecto/mapa-rosario`);
    expect(m.text).not.toContain("<strong>");
    expect(m.text.trim().endsWith(SITE)).toBe(true);
  });

  it("en inglés usa /en y el texto para quien lo conoce", () => {
    const m = publishedMail(
      { ...sub, role: "conocido", name: null },
      "en",
      SITE,
    );
    expect(m.subject).toBe("Mapa de Rosario is now on civictech.ar");
    expect(m.html).toContain(`href="${SITE}/en/proyecto/mapa-rosario"`);
    expect(m.html).toContain("Do you know the people behind it?");
    expect(m.text.startsWith("Hi!")).toBe(true);
    expect(m.text.trim().endsWith(`${SITE}/en`)).toBe(true);
  });

  it("escapa el nombre del proyecto y de quien lo sumó", () => {
    const m = publishedMail(
      { ...sub, project: "A <b>&</b>", name: '"Eve"' },
      "es",
      SITE,
    );
    expect(m.html).not.toContain("<b>&</b>");
    expect(m.html).toContain("A &lt;b&gt;&amp;&lt;/b&gt;");
    expect(m.html).toContain("&quot;Eve&quot;");
  });
});

describe("rejectedMail", () => {
  it("muestra el motivo, escapado, sin cabecera", () => {
    const m = rejectedMail(sub, "no es <tecnología> cívica", "es", SITE);
    expect(m.subject).toBe("Sobre Mapa de Rosario en civictech.ar");
    expect(m.html).toContain("No es &lt;tecnología&gt; cívica");
    expect(m.html).not.toContain("opengraph-image");
    expect(m.text).toContain(
      "Por ahora no lo publicamos: no es <tecnología> cívica.",
    );
  });

  it("en inglés avisa que el motivo está en castellano", () => {
    const m = rejectedMail(sub, "duplicado", "en", SITE);
    expect(m.text).toContain("duplicado (in Spanish).");
  });
});
