import { ogContentType, ogSize, renderOgImage } from "@/app/ui/ogImage";

export const dynamic = "force-static";
export const alt = "How Much CO₂ Does an EV Save? – Relux Electric";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage("How Much CO₂ Does an EV Save?", "EV vs petrol emissions in India");
}
