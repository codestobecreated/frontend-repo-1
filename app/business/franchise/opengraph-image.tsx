import { ogContentType, ogSize, renderOgImage } from "@/app/ui/ogImage";

export const dynamic = "force-static";
export const alt = "EV Charging Station Franchise – Relux Electric";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage("EV Charging Station Franchise", "60 kW from ₹10 lakh · 120 kW ₹20 lakh · 240 kW Super Hub ₹1 crore");
}
