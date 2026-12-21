import type { Metadata } from "next";
import { Work_Sans, Cormorant_Garamond, Abhaya_Libre } from "next/font/google";
import "./globals.css";

const workSans = Work_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-work-sans",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const abhaya = Abhaya_Libre({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-abhaya",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ),
  title: {
    default: "The Flabbergast Creations | Photography Studio by Vishal Saini",
    template: "%s | The Flabbergast Creations",
  },
  description:
    "Photography portfolio of Vishal Saini in Jaipur, Rajasthan — crafting emotional photo projects across weddings, pre-weddings, fashion, architecture, and products.",
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "The Flabbergast Creations",
    title: "The Flabbergast Creations | Photography Studio by Vishal Saini",
    description:
      "Photography portfolio of Vishal Saini in Jaipur, Rajasthan — crafting emotional photo projects.",
  },
  twitter: {
    card: "summary_large_image",
    title: "The Flabbergast Creations | Vishal Saini Photography Studio",
    description:
      "We craft emotional photo projects across weddings, pre-weddings, fashion, architecture, and products.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${workSans.variable} ${cormorant.variable} ${abhaya.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#f7f5f1] text-[#7d7d84] flex flex-col">
        {children}
      </body>
    </html>
  );
}
