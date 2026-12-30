import type { ReactNode } from "react";
import type { Post } from "@/content/posts/types";
import { Cite } from "../Cite";

/**
 * The frame around a figure in a post: what it shows, the figure itself, how to read it, and the
 * sources its numbers come from.
 *
 * Written in a post as
 *   <Figure title="…" note="…" sources={["uptime-2026"]}> … </Figure>
 */
export function Figure({
  title,
  note,
  sources = [],
  post,
  children,
}: {
  title: string;
  note?: string;
  sources?: string[];
  post: Post;
  children: ReactNode;
}) {
  return (
    <figure className="figure">
      <figcaption className="figure-title">{title}</figcaption>
      {children}
      {(note || sources.length > 0) && (
        <p className="figure-note">
          {note}
          {sources.map((id) => (
            <Cite key={id} id={id} post={post} />
          ))}
        </p>
      )}
    </figure>
  );
}
