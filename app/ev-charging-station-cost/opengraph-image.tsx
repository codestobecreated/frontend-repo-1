import { ogContentType, ogSize, renderOgImage } from "@/app/ui/ogImage";

export const dynamic = "force-static";
export const alt = "EV Charging Station Cost in India – Relux Electric";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage("EV Charging Station Cost in India", "What a 60, 120 or 240 kW station costs");
}
