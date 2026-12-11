import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Qivento — Your World. Your Event. Your Experience.",
  description:
    "Discover extraordinary live experiences. Explore events, find your people, and book your next unforgettable moment with Qivento.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}