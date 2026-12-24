import type { MetadataRoute } from "next";
import { meta, person } from "@/content/site";

/** For Android phones, when someone adds the site to their home screen. It opens in the browser like any other page. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: person.name,
    short_name: person.shortName,
    description: meta.description,
    start_url: "/",
    display: "browser",
    background_color: "#dbe0e3",
    theme_color: "#dbe0e3",
    icons: [
      { src: "/images/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/images/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/images/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
