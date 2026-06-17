import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Providers } from "@/components/Providers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://cad-works.app'),
  title: {
    default: "CAD Works",
    template: "%s | CAD Works",
  },
  description:
    "CAD Works 3D prints your custom parts in-house and ships them fast with free tracked delivery.",
  keywords: [
    "3d printing service",
    "custom fabrication",
    "rapid prototyping",
    "stl generation",
    "free shipping"
  ],
  icons: {
    icon: "/assets/logo-mark.svg",
    shortcut: "/assets/logo-mark.svg",
    apple: "/assets/logo-mark.svg",
  },
  openGraph: {
    title: "CAD Works",
    description:
      "We design, print, and ship custom 3D printed products with free US shipping on every order.",
    url: "https://cad-works.app",
    siteName: "CAD Works",
    images: [
      {
        url: "/assets/hero-art.svg",
        width: 1200,
        height: 800,
        alt: "Stylized 3D printed objects from CAD Works",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "CAD Works",
    description: "Describe it. We 3D print it and ship it free across the US.",
    images: ["/assets/hero-art.svg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
