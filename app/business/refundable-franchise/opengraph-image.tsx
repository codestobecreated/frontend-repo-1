import { ogContentType, ogSize, renderOgImage } from "@/app/ui/ogImage";

export const dynamic = "force-static";
export const alt = "Refundable EV Charging Franchise – Relux Electric";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage("Refundable EV Charging Franchise", "Performance-linked protection and monthly support");
}
