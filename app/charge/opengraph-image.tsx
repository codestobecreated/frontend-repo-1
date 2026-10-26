import { ogContentType, ogSize, renderOgImage } from "@/app/ui/ogImage";

export const dynamic = "force-static";
export const alt = "How Long Does Your EV Take to Charge? – Relux Electric";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage("How Long Does Your EV Take to Charge?", "Charging time for India's electric cars");
}
