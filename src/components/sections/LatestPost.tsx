import Link from "next/link";
import type { CSSProperties } from "react";
import { posts } from "@/content/posts";
import { blog } from "@/content/site";

/**
 * One line on the home page: the newest blog post, and the way to the rest. It is drawn as a slim
 * blank panel, the kind that fills a spare unit in a rack. Until a post is published there is
 * nothing to show, and the home page is as it was.
 */
export function LatestPost() {
  const [latest] = posts;
  if (!latest) return null;
  const topic = blog.topics[latest.topic];
  return (
    <aside
      className="panels latest-post"
      aria-label={blog.title.join(" ")}
      style={{ "--fibre": `var(--color-fibre-${topic.colour})` } as CSSProperties}
    >
      <p className="unit-front latest-front">
        <span className="latest-label">{blog.latestOnHomePage}</span>
        {/* Pressing anywhere on the panel opens the post. It is fetched ahead in full, so that it opens at once. */}
        <Link className="latest-name" href={`/blog/${latest.slug}`} prefetch>
          {latest.title.join(" ")}
        </Link>
        <Link className="latest-all" href="/blog">
          {blog.allPosts}
        </Link>
      </p>
    </aside>
  );
}
