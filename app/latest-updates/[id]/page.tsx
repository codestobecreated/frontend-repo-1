import type { Metadata } from "next";
import LatestUpdateDetailClient from "./LatestUpdateDetailClient";
import { BASE_URL, SITE_URL } from "@/app/ui/baceurl";
import { OG_IMAGE_URL, fetchApiList } from "@/app/ui/seo";
import { pickUpdates, type RawUpdate } from "./updateData";

export const dynamic = "force-static";

export async function generateStaticParams() {
  const paths: { id: string }[] = [
    { id: "art-feat" },
    { id: "up-1" },
    { id: "up-2" },
    { id: "up-3" },
    { id: "up-4" },
    { id: "up-5" },
    { id: "1" },
    { id: "2" },
    { id: "3" },
    { id: "4" },
    { id: "5" },
    { id: "6" },
  ];
  try {
    const res = await fetch(`${BASE_URL}/api/latest-updates/`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      const list = Array.isArray(data) ? data : data.results || [];
      list.forEach((item: any) => {
        if (item.id) {
          paths.push({ id: String(item.id) });
        }
      });
    }
  } catch {
    // Backend offline during static generation
  }
  return paths;
}

async function loadUpdate(id: string) {
  const list = await fetchApiList<RawUpdate>("/api/latest-updates/");
  return pickUpdates(id, list);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const canonical = `${SITE_URL}/latest-updates/${id}`;
  const { update } = await loadUpdate(id);
  const title = update ? `${update.title} | Relux Electric` : "Latest Update | Relux Electric";
  const plain = (update?.excerpt || update?.content || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const description = plain ? (plain.length > 155 ? `${plain.slice(0, 152).trimEnd()}...` : plain) : "Latest update and announcement from Relux Electric, India's EV charging network.";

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

export default async function LatestUpdatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { update, recent } = await loadUpdate(id);
  return <LatestUpdateDetailClient initialUpdate={update} initialRecent={recent} />;
}
