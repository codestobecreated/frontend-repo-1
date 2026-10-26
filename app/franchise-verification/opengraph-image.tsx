import { ogContentType, ogSize, renderOgImage } from "@/app/ui/ogImage";

export const dynamic = "force-static";
export const alt = "Verify Relux Franchise Offers – Relux Electric";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage("Verify Relux Franchise Offers", "Official contacts and red flags to avoid scams");
}
