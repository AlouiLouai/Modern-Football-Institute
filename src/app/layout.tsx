import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["500", "700", "900"],
  variable: "--font-montserrat",
  display: "swap",
});

// Placeholder — replace with the real production domain once one is registered.
const siteUrl = "https://www.mfi-academy.example";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "MFI | Modern Football Institute",
  description:
    "Modern Football Institute — youth-to-pro football training in Maknassy, Tunisia, founded by Moifak Ghabri. Book a trial session for your player today.",
  keywords: [
    "football academy Tunisia",
    "Maknassy football",
    "youth football training",
    "MFI Modern Football Institute",
    "Moifak Ghabri",
  ],
  openGraph: {
    title: "MFI | Modern Football Institute",
    description:
      "Youth-to-pro football training in Maknassy, Tunisia. Book a trial session for your player today.",
    url: siteUrl,
    siteName: "Modern Football Institute",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "MFI | Modern Football Institute",
    description:
      "Youth-to-pro football training in Maknassy, Tunisia. Book a trial session for your player today.",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "SportsActivityLocation",
  name: "Modern Football Institute",
  description:
    "Youth-to-pro football training academy in Maknassy, Tunisia, founded by Moifak Ghabri.",
  url: siteUrl,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Maknassy",
    addressCountry: "TN",
  },
  founder: {
    "@type": "Person",
    name: "Moifak Ghabri",
  },
  sport: "Football",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={montserrat.variable}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body className="min-h-full flex flex-col font-sans bg-[#030712] text-white">
        {children}
      </body>
    </html>
  );
}
