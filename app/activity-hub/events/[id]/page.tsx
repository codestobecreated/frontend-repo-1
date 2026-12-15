import type { Metadata } from "next";
import Link from "next/link";
import EventGalleryClient, { type EventDetail } from "./EventGalleryClient";
import { SITE_URL } from "@/app/ui/baceurl";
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
    // No event behind this URL (e.g. the placeholder built when the admin has no events): keep it out of search.
    ...(event ? {} : { robots: { index: false, follow: true } }),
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

// One page per event that exists in the admin. A static export needs at least one page per dynamic route, so
// with no events a single placeholder is built: noindex, not linked anywhere, and saying plainly there is no
// gallery. (The old fallback ids 1, 2, 3 produced empty "Loading Gallery..." pages for events that do not exist.)
const NO_EVENTS = "none";

export async function generateStaticParams(): Promise<{ id: string }[]> {
  const events = await fetchApiList<EventDetail>("/api/events/");
  const ids = events.filter((e) => e?.id !== undefined && e?.id !== null).map((e) => ({ id: String(e.id) }));
  return ids.length > 0 ? ids : [{ id: NO_EVENTS }];
}

export default async function EventGalleryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = id === NO_EVENTS ? null : await loadEvent(id);
  if (!event) {
    return (
      <main className="flex min-h-[70vh] flex-col items-center justify-center bg-[#080808] px-6 pb-20 pt-32 text-center text-white">
        <h1 className="text-2xl font-bold md:text-3xl">This event gallery is not available</h1>
        <p className="mt-3 max-w-md text-white/60">
          Station launches, partner meets and event photos are on the Activity Hub.
        </p>
        <Link
          href="/activity-hub"
          className="mt-8 inline-flex items-center rounded-full bg-[#00b14f] px-6 py-3 text-sm font-bold text-white hover:bg-[#009643]"
        >
          Go to Activity Hub
        </Link>
      </main>
    );
  }
  return <EventGalleryClient params={params} initialEvent={event} />;
}
