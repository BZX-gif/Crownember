import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { Chrome } from "@/components/chrome";
import { SecurityGuard } from "@/components/security-guard";
import { ToastProvider } from "@/components/toast";
import { PetalFall } from "@/components/petal-fall";
import { FlowerBurst } from "@/components/flower-burst";
import { getSessionUser } from "@/lib/auth";
import { countPendingRequests } from "@/lib/social";
import { serializeUser } from "@/lib/utils";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://crownember.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "BlazeZoneX",
  title: {
    default: "BlazeZoneX — Where the wild web blooms",
    template: "%s · BlazeZoneX",
  },
  description:
    "BlazeZoneX is a global community for conversations worth returning to: a permanent forum, ephemeral rooms, and direct messages built around real people.",
  keywords: ["community", "forum", "conversations", "discussions", "BlazeZoneX"],
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
    shortcut: ["/favicon.ico"],
  },
  manifest: "/manifest.json",
  openGraph: {
    title: "BlazeZoneX — Where the wild web blooms",
    description:
      "A global community for conversations worth returning to. Permanent forum, ephemeral rooms, real people.",
    type: "website",
    siteName: "BlazeZoneX",
    url: siteUrl,
  },
  twitter: {
    card: "summary_large_image",
    title: "BlazeZoneX — Where the wild web blooms",
    description:
      "A global community for conversations worth returning to. Permanent forum, ephemeral rooms, real people.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const user = await getSessionUser();
  const publicUser = user ? serializeUser(user) : null;
  const pendingRequests = user ? await countPendingRequests(user.id) : 0;

  return (
    <html lang="en">
      <body className="min-h-screen bg-black text-fg antialiased">
        <ToastProvider>
          <SecurityGuard />
          <PetalFall />
          <FlowerBurst />
          <Chrome user={publicUser} pendingRequests={pendingRequests}>
            {children}
          </Chrome>
        </ToastProvider>
      </body>
    </html>
  );
}
