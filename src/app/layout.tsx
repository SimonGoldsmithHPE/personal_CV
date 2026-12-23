import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { meta, person } from "@/content/site";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(meta.url),
  title: meta.title,
  description: meta.description,
  authors: [{ name: person.name }],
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
