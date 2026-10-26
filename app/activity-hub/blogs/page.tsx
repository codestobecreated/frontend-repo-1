import BlogsListClient, { type BlogPost } from "./BlogsListClient";
import { fetchApiList } from "@/app/ui/seo";

export const dynamic = "force-static";

export default async function BlogsPage() {
  const posts = await fetchApiList<BlogPost>("/api/blogs/");
  return <BlogsListClient initialPosts={posts} />;
}
