import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Panel | Relux Electric",
  robots: {
    index: false,
    follow: false,
  },
  // Installable as its own app (Relux logo, opens straight into this panel)
  manifest: "/panel-app/admin.webmanifest",
  icons: { icon: "/panel-app/icon-192.png", apple: "/panel-app/icon-192.png" },
  appleWebApp: { capable: true, title: "Relux Manager", statusBarStyle: "default" },
};

export default function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
