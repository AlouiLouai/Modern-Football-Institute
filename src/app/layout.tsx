import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MFI | Modern Football Institute",
  description: "Where Talent Gets Measured, Not Guessed.",
  icons: {
    icon: "/new-mfi-logo.jpg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-full flex flex-col font-sans bg-[#030712] text-white">
        {children}
      </body>
    </html>
  );
}
