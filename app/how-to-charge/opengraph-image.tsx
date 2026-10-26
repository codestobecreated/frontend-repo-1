import { ogContentType, ogSize, renderOgImage } from "@/app/ui/ogImage";

export const dynamic = "force-static";
export const alt = "How to Charge Your EV – Relux Electric";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage("How to Charge Your EV", "Step by step at a Relux charging station");
}
