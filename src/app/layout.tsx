import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { meta, person } from "@/content/site";
import "./globals.css";

/** Made by execution/prepare_font.py, which leaves out what the site doesn’t use. */
const archivo = localFont({
  src: "./fonts/archivo.woff2",
  weight: "400 750",
  declarations: [{ prop: "font-stretch", value: "72% 125%" }],
  variable: "--font-archivo",
  display: "swap",
});

/** Where the site is live. Vercel fills this in, and it changes by itself once the domain is connected. */
const liveAddress = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const metadata: Metadata = {
  metadataBase: new URL(liveAddress ? `https://${liveAddress}` : meta.url),
  title: meta.title,
  description: meta.description,
  authors: [{ name: person.name }],
  // The name under the icon on an iPhone’s home screen. It opens in the browser like any other page.
  appleWebApp: { capable: false, title: person.shortName },
  alternates: { canonical: "/" },
  // What LinkedIn and others show with a link to the site.
  openGraph: {
    type: "website",
    locale: "en_GB",
    url: "/",
    siteName: person.name,
    title: meta.title,
    description: meta.description,
    images: [{ url: "/images/share.jpg", width: 1200, height: 630, alt: meta.shareImageDescription }],
  },
  twitter: { card: "summary_large_image" },
  // Keeps the unfinished site out of search engines. Remove at launch.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#dbe0e3",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GB" className={archivo.variable}>
      <body>{children}</body>
    </html>
  );
}
