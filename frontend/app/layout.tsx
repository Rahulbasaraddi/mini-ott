import type { Metadata, Viewport } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Mini-OTT",
  description: "Stream videos, manage watchlists, and track playback.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Mini-OTT",
  },
};

export const viewport: Viewport = {
  themeColor: "#09090b",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-zinc-950 text-white antialiased">
        <Navbar />
        {/* md:pl-52 leaves room for the fixed desktop sidebar; pb-20 leaves room for the mobile bottom bar */}
        <main className="min-h-screen pt-28 pb-20 md:pt-16 md:pb-6 md:pl-52">
          {children}
        </main>
      </body>
    </html>
  );
}
