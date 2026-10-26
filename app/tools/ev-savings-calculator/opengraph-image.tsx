import { ogContentType, ogSize, renderOgImage } from "@/app/ui/ogImage";

export const dynamic = "force-static";
export const alt = "EV vs Petrol Cost Calculator – Relux Electric";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage("EV vs Petrol Cost Calculator", "Running cost per km, month and year");
}
