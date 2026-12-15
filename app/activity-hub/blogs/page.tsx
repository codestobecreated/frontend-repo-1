import BlogsListClient, { type BlogPost } from "./BlogsListClient";
import { toBlogCard } from "./blogCards";
import { fetchApiList } from "@/app/ui/seo";

export const dynamic = "force-static";

export default async function BlogsPage() {
  const posts = await fetchApiList<BlogPost>("/api/blogs/");
  // Only what a card shows goes into the HTML (no full content or subtopics).
  return <BlogsListClient initialPosts={posts.map(toBlogCard)} />;
}
