import type { Metadata, Viewport } from "next";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/fraunces";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "ECHO. Every Choice Has an Impact.", template: "%s · ECHO" },
  description:
    "Small choices. A bigger ECHO. Track the food, plastic and clothing choices you make, understand your footprint, and find your own path to more sustainable living.",
  applicationName: "ECHO",
};

export const viewport: Viewport = {
  themeColor: "#244B3B",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
