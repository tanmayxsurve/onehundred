import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "onehundred - Limited Digital Showcase",
  description: "100 permanent spaces for your brand. Sequential pricing from $5 to $500. One-time ownership.",
  keywords: ["showcase", "digital marketplace", "limited edition", "brand spaces"],
  authors: [{ name: "onehundred" }],
  openGraph: {
    title: "onehundred - Limited Digital Showcase",
    description: "100 permanent spaces for your brand",
    url: "https://onehundred.dev",
    type: "website",
  },
};

interface LayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({ children }: LayoutProps) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/icon.svg" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@400;500;700;800&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
