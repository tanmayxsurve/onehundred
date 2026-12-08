import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { getOrganizationSchema } from "./structured-data";

export const metadata: Metadata = {
  metadataBase: new URL("https://one100.space"),
  title: "onehundred - Limited Digital Showcase",
  description: "100 permanent spaces for your brand. Sequential pricing from $5 to $500. One-time ownership.",
  keywords: ["showcase", "digital marketplace", "limited edition", "brand spaces", "web3", "nft alternative", "digital real estate"],
  authors: [{ name: "onehundred" }],
  creator: "onehundred",
  publisher: "onehundred",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: "onehundred - Limited Digital Showcase",
    description: "100 permanent spaces for your brand. Sequential pricing from $5 to $500. One-time ownership.",
    url: "https://one100.space",
    siteName: "onehundred",
    images: [
      {
        url: "https://one100.space/og-image.png",
        width: 1200,
        height: 630,
        alt: "onehundred - 100 permanent digital spaces",
        type: "image/png",
      },
      {
        url: "https://one100.space/og-image-square.png",
        width: 800,
        height: 800,
        alt: "onehundred - 100 permanent digital spaces",
        type: "image/png",
      },
    ],
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "onehundred - Limited Digital Showcase",
    description: "100 permanent spaces for your brand. Sequential pricing from $5 to $500. One-time ownership.",
    images: ["https://one100.space/og-image.png"],
    creator: "@onehundred",
  },
  alternates: {
    canonical: "https://one100.space",
  },
  verification: {
    google: "", // Add your Google Search Console verification code
  },
};

interface LayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({ children }: LayoutProps) {
  const organizationSchema = getOrganizationSchema();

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
      <body className="min-h-full flex flex-col">
        <Script
          id="organization-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema),
          }}
        />
        {children}
      </body>
    </html>
  );
}
