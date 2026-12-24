import { Navbar } from "@/components/Navbar";
import "./globals.css";

export const metadata = { title: "Mini-OTT" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <main className="p-4 pt-18 md:pl-56">{children}</main>
      </body>
    </html>
  );
}
