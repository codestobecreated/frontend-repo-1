import { ogContentType, ogSize, renderOgImage } from "@/app/ui/ogImage";

export const dynamic = "force-static";
export const alt = "EV Charging Stations Near You – Relux Electric";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage("EV Charging Stations Near You", "24x7 CCS2 DC fast chargers with map and directions");
}
