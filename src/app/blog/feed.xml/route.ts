import { blogIsOpen, posts } from "@/content/posts";
import { blog, meta, person } from "@/content/site";

/** Characters that would otherwise be read as part of the XML itself. */
const safe = (text: string) =>
  text.replace(/[<>&'"]/g, (mark) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[mark]!);

/** The posts as an RSS feed, newest first. It only changes when the site is built again. */
async function feed() {
  "use cache";
  const items = posts.map((post) => {
    const address = `${meta.url}/blog/${post.slug}`;
    return `    <item>
      <title>${safe(post.title.join(" "))}</title>
      <link>${address}</link>
      <guid isPermaLink="true">${address}</guid>
      <pubDate>${new Date(`${post.published}T09:00:00Z`).toUTCString()}</pubDate>
      <category>${safe(blog.topics[post.topic].name)}</category>
      <description>${safe(post.summary)}</description>
    </item>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${safe(blog.feedTitle)}</title>
    <link>${meta.url}/blog</link>
    <atom:link href="${meta.url}/blog/feed.xml" rel="self" type="application/rss+xml" />
    <description>${safe(blog.description)}</description>
    <language>en-GB</language>
    <managingEditor>${safe(person.name)}</managingEditor>
${items.join("\n")}
  </channel>
</rss>
`;
}

/** For readers who follow blogs in a feed reader. There is no feed until there is a post. */
export async function GET() {
  if (!blogIsOpen) return new Response("Not found", { status: 404 });
  return new Response(await feed(), { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
