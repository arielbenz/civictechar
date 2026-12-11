import { getProjects } from "@/lib/data";
import { getDict } from "@/lib/i18n";
import { OG_SIZE, homeOgImage } from "@/lib/og";

/**
 * La imagen principal en castellano, en /opengraph-image. Se queda en la raíz (y no en /es/...) para que
 * sigan andando las direcciones que ya guardaron X, WhatsApp y los mails. La de inglés está en
 * app/[lang]/opengraph-image.tsx.
 */
export const alt = getDict("es").og.homeAlt;
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return homeOgImage(getDict("es"), await getProjects());
}
