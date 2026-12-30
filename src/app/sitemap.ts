import type { MetadataRoute } from "next";
import { blogIsOpen, posts } from "@/content/posts";
import { meta } from "@/content/site";

/** The list of pages for search engines: the home page, and the blog once it has a post. Drafts are left out. */
export default function sitemap(): MetadataRoute.Sitemap {
  const published = posts.filter((post) => !post.draft);
  return [
    { url: meta.url },
    ...(blogIsOpen && published.length > 0 ? [{ url: `${meta.url}/blog`, lastModified: published[0].published }] : []),
    ...published.map((post) => ({ url: `${meta.url}/blog/${post.slug}`, lastModified: post.updated ?? post.published })),
  ];
}
