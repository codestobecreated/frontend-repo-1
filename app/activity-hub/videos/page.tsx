import VideoGalleryClient, { type BlogItem, type VideoHeroSlideItem, type VideoItem } from "./VideoGalleryClient";
import { fetchApiList } from "@/app/ui/seo";
import { SITE_URL } from "@/app/ui/baceurl";
import { JsonLd } from "@/app/ui/landing";
import { videoListJsonLd } from "@/app/ui/videoSchema";

export const dynamic = "force-static";

export default async function VideosPage() {
  const [videos, blogs, slides] = await Promise.all([
    fetchApiList<VideoItem>("/api/videos/"),
    fetchApiList<BlogItem>("/api/articles/"),
    fetchApiList<VideoHeroSlideItem>("/api/video-hero-slides/"),
  ]);
  // Videos from the backend, rebuilt on every build
  const schema = videoListJsonLd(videos, "Relux Electric videos", `${SITE_URL}/activity-hub/videos#videos`);
  return (
    <>
      {schema && <JsonLd data={schema} />}
      <VideoGalleryClient initial={{ videos, blogs, slides }} />
    </>
  );
}
