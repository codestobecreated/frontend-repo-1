"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

// Events live on the Activity Hub page; this route only redirects there (its canonical points there too).
// The heading and link are what crawlers and no-JS visitors see before the redirect runs.
export default function EventsPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/activity-hub");
  }, [router]);

  return (
    <main className="min-h-[60vh] bg-black text-white flex flex-col items-center justify-center px-6 text-center">
      <h1 className="text-2xl md:text-4xl font-bold">Relux Electric EV Charging Events &amp; Launches</h1>
      <p className="mt-3 text-white/60 text-sm">
        Station launches, partner meets and event galleries are on the{" "}
        <Link href="/activity-hub" className="text-[#00b14f] hover:underline">
          Activity Hub
        </Link>
        .
      </p>
    </main>
  );
}
