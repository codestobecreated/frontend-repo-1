import { ORG_ID, absoluteMediaUrl } from "@/app/ui/seo";

// VideoObject structured data built from backend video rows at build time, so videos added or removed in the admin
// show up in the schema on the next build. Google needs a playable video, a thumbnail and an upload date, so only
// YouTube videos and direct MP4/WebM files are included (Instagram links have no public thumbnail or embed).

type VideoRow = {
  title?: string;
  description?: string;
  video_url?: string;
  thumbnail?: string;
  created_at?: string;
};

const YOUTUBE_ID = /(?:youtu\.be\/|youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|shorts\/)([a-zA-Z0-9_-]{11})/i;

export function videoObject(row: VideoRow) {
  const url = (row.video_url || "").trim();
  const name = (row.title || "").trim();
  if (!url || !name || !row.created_at) return null;
  const description = (row.description || "").trim() || `${name} – Relux Electric`;
  const yt = url.match(YOUTUBE_ID);
  if (yt) {
    const id = yt[1];
    return {
      "@type": "VideoObject",
      name,
      description,
      thumbnailUrl: [absoluteMediaUrl(row.thumbnail) || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`],
      uploadDate: row.created_at,
      embedUrl: `https://www.youtube.com/embed/${id}`,
      url: `https://www.youtube.com/watch?v=${id}`,
      publisher: { "@id": ORG_ID },
    };
  }
  const thumb = absoluteMediaUrl(row.thumbnail);
  if (/\.(mp4|webm)(\?.*)?$/i.test(url) && thumb) {
    return {
      "@type": "VideoObject",
      name,
      description,
      thumbnailUrl: [thumb],
      uploadDate: row.created_at,
      contentUrl: absoluteMediaUrl(url),
      publisher: { "@id": ORG_ID },
    };
  }
  return null;
}

export function videoListJsonLd(rows: VideoRow[], listName: string, id: string) {
  const videos = rows.map(videoObject).filter((v): v is NonNullable<typeof v> => v !== null);
  if (!videos.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": id,
    name: listName,
    itemListElement: videos.map((v, i) => ({ "@type": "ListItem", position: i + 1, item: v })),
  };
}
