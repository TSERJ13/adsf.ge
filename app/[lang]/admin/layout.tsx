import type { Metadata } from "next";

// The admin saves to the home screen as its own app that opens /admin.
export const metadata: Metadata = {
  manifest: "/admin.webmanifest",
  appleWebApp: { capable: true, title: "ADSF ადმინი", statusBarStyle: "default" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
