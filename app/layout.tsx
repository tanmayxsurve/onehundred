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
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
