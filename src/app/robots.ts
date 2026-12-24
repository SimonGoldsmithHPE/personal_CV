import type { MetadataRoute } from "next";
import { meta } from "@/content/site";

/** Lets every search engine read the site, and tells it where the list of pages is. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${meta.url}/sitemap.xml` };
}
