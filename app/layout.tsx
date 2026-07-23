import type { Metadata } from "next";
import { Fraunces } from "next/font/google";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://verdaro.vercel.app"),
  title: "Verdaro — Carbon credit verification, settled at the source",
  description:
    "Verdaro is an agentic settlement layer for carbon credits. AI verifier agents validate on-farm sustainability practices and pay smallholder farmers directly in USDC, on Arc.",
  keywords: [
    "carbon credits",
    "stablecoin",
    "USDC",
    "Arc blockchain",
    "Circle",
    "agentic economy",
    "smallholder farmers",
    "Vietnam coffee",
    "EU CBAM",
    "ERC-8004",
    "ERC-8183",
  ],
  authors: [{ name: "Verdaro Team" }],
  openGraph: {
    title: "Verdaro — Carbon credit verification, settled at the source",
    description:
      "Autonomous carbon credit verification and USDC settlement for smallholder farmers, built on Arc.",
    type: "website",
    locale: "en_US",
    url: "https://verdaro.vercel.app",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Verdaro — Programmable Carbon Settlement on Arc",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Verdaro — Carbon credit verification, settled at the source",
    description:
      "Autonomous carbon credit verification and USDC settlement for smallholder farmers, built on Arc.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${GeistSans.variable} ${GeistMono.variable}`}
    >
      <body className="font-sans antialiased paper-grain">{children}</body>
    </html>
  );
}
