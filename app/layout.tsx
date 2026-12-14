import type { Metadata, Viewport } from "next";
import { FeedbackButton } from "@/components/feedback";
import "./globals.css";

export const metadata: Metadata = { title: "Floriánek — aplikace pro SDH" };
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#CC2222" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="cs">
      <body className="bg-papir text-[#1a1a18] antialiased">
        {children}
        <FeedbackButton />
      </body>
    </html>
  );
}
