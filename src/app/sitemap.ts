import type { MetadataRoute } from "next";
import { meta } from "@/content/site";

/** The list of pages for search engines. There is only one. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: meta.url }];
}
