import { BASE_URL } from "@/app/ui/baceurl";

// Card-sized copy of a backend media image, served by the backend's /media-thumb/<width>/ (core/thumbs.py).
// Cards ~300 px wide were downloading 1920 px originals. Any other URL is returned unchanged.
export function mediaThumb(url: string | undefined, width: 320 | 640 | 960): string | undefined {
  if (!url) return url;
  const prefix = `${BASE_URL}/media/`;
  return url.startsWith(prefix) ? `${BASE_URL}/media-thumb/${width}/${url.slice(prefix.length)}` : url;
}
