import { ogContentType, ogSize, renderOgImage } from "@/app/ui/ogImage";

export const dynamic = "force-static";
export const alt = "Franchise vs CaaS vs Zero Investment – Relux Electric";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage("Franchise vs CaaS vs Zero Investment", "Compare Relux EV charging business models");
}
