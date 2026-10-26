import type { Metadata } from "next";
import EventGalleryClient, { type EventDetail } from "./EventGalleryClient";
import { BASE_URL, SITE_URL } from "@/app/ui/baceurl";
import { OG_IMAGE_URL, fetchApiList, fitTitle } from "@/app/ui/seo";

async function loadEvent(id: string) {
  const events = await fetchApiList<EventDetail>("/api/events/");
  return events.find((e) => String(e.id) === String(id)) ?? null;
}

export const dynamic = "force-static";
export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const canonical = `${SITE_URL}/activity-hub/events/${id}`;
  const event = await loadEvent(id);
  const title = fitTitle(event ? `${event.title} – Event Gallery | Relux` : `EV Charging Event Gallery | Relux Electric`);
  const plain = (event?.description || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const description = plain
    ? plain.length > 155 ? `${plain.slice(0, 152).trimEnd()}...` : plain
    : "Photos and highlights from Relux Electric EV charging events.";

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: "Relux Electric",
      images: [OG_IMAGE_URL],
    },
  };
}

export async function generateStaticParams(): Promise<{ id: string }[]> {
  try {
    const res = await fetch(`${BASE_URL}/api/events/`, { cache: "no-store" });
    if (res.ok) {
      const events = (await res.json()) as Array<{ id?: string | number | null }>;
      const params = Array.isArray(events)
        ? events
            .map((event) => event?.id)
            .filter((id) => id !== undefined && id !== null)
            .map((id) => ({ id: String(id) }))
        : [];

      if (params.length > 0) {
        return params;
      }
    }
  } catch {
    // Fall back to seeded event ids when the backend is not running during export.
  }

  return [{ id: "1" }, { id: "2" }, { id: "3" }];
}

export default async function EventGalleryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EventGalleryClient params={params} initialEvent={await loadEvent(id)} />;
}
