import type { Metadata } from "next";
import Home from "./home/page";
import { SITE_URL } from "@/app/ui/baceurl";

// Set here, not in the root layout, so pages without their own canonical don't inherit the homepage's.
// Static export: lets the build-time no-store fetches run instead of marking the page dynamic.
export const dynamic = "force-static";

export const metadata: Metadata = {
  alternates: {
    canonical: `${SITE_URL}/`,
  },
};

export default async function RootHomePage() {
  return <Home />;
}
