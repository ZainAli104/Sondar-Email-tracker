import type { Metadata } from "next";
import { Hanken_Grotesk, JetBrains_Mono } from "next/font/google";
import TopLoader from "@/components/TopLoader";
import "./globals.css";

const hanken = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Sondar — open-source email tracking, on your server",
  description:
    "Sondar tracks email opens and link clicks for Gmail — and keeps every byte on your server. Honest confidence levels, never inflated guesses. Self-hosted, open source, AGPL-3.0.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${hanken.variable} ${jetbrains.variable} antialiased`}
    >
      <body className="min-h-screen">
        <TopLoader />
        {children}
      </body>
    </html>
  );
}
