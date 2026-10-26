import { ogContentType, ogSize, renderOgImage } from "@/app/ui/ogImage";

export const dynamic = "force-static";
export const alt = "Become a Relux Dealer – Relux Electric";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage("Become a Relux Dealer", "EV charging dealership programme");
}
