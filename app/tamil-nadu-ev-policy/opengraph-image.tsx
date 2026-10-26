import { ogContentType, ogSize, renderOgImage } from "@/app/ui/ogImage";

export const dynamic = "force-static";
export const alt = "Tamil Nadu EV Policy 2023 – Relux Electric";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage("Tamil Nadu EV Policy 2023", "Subsidy, road tax and charging rules explained");
}
