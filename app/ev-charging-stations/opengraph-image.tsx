import { ogContentType, ogSize, renderOgImage } from "@/app/ui/ogImage";

export const dynamic = "force-static";
export const alt = "EV Charging Stations by City – Relux Electric";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage("EV Charging Stations by City", "Chennai, Salem, Coimbatore, Puducherry and more");
}
