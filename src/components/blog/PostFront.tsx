import Link from "next/link";
import type { CSSProperties } from "react";
import { blog } from "@/content/site";
import type { Post } from "@/content/posts/types";
import { shortDate } from "./dates";
import { outlineOf } from "./outline";

/**
 * One post in the list, drawn as the front of a unit in a rack: mounting edges with a screw in each
 * corner, and a handle in the colour of the post’s topic. The newest one is taller and says more.
 */
export function PostFront({ post, latest = false }: { post: Post; latest?: boolean }) {
  const topic = blog.topics[post.topic];
  const { minutes } = outlineOf(post.slug);
  return (
    <li
      className={latest ? "unit post-unit post-latest" : "unit post-unit"}
      style={{ "--fibre": `var(--color-fibre-${topic.colour})` } as CSSProperties}
    >
      {/* Fetched ahead in full, so that the post opens at once when its unit is pressed. */}
      <Link className="unit-front post-front" href={`/blog/${post.slug}`} prefetch>
        <span className="post-words">
          <span className="post-label">
            <time dateTime={post.published}>{shortDate(post.published)}</time>
            <span className="topic">{topic.name}</span>
            <span>{blog.readingTime(minutes)}</span>
          </span>
          <span className="post-name" role="heading" aria-level={2}>
            {post.title.map((line) => (
              <span key={line}>{line} </span>
            ))}
          </span>
          {latest && <span className="post-gist">{post.summary}</span>}
          {latest && <span className="post-action">{blog.read}</span>}
        </span>
        {/* The same perforated grille as the fronts of the tools on the home page. It takes whatever room the words leave. */}
        <span className="grille" aria-hidden="true" />
      </Link>
    </li>
  );
}
