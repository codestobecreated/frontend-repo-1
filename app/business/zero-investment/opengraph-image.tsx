import { ogContentType, ogSize, renderOgImage } from "@/app/ui/ogImage";

export const dynamic = "force-static";
export const alt = "Zero Investment EV Charging – Relux Electric";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage("Zero Investment EV Charging", "Your land, our charger – earn a revenue share on every charge");
}
