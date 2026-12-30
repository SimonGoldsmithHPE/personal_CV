import { blog } from "@/content/site";
import type { Post } from "@/content/posts/types";

/**
 * The number of a source, in the text of a post. It is a link to that source in the list at the
 * foot of the post. Where scripts run, SourceCards also opens a card about the source beside it.
 *
 * Written in a post as <Cite id="uptime-2026" />. A name that isn’t among the post’s sources stops
 * the site from being built, so a number can never point at nothing.
 */
export function Cite({ id, post }: { id: string; post: Post }) {
  const place = post.sources.findIndex((source) => source.id === id);
  if (place < 0) {
    const known = post.sources.map((source) => source.id).join(", ");
    throw new Error(`The post "${post.slug}" cites "${id}", which is not one of its sources (${known}).`);
  }
  const number = place + 1;
  return (
    <a
      className="cite"
      href={`#source-${number}`}
      data-source={number}
      aria-label={blog.sourceNumber(number, post.sources[place].title)}
    >
      {number}
    </a>
  );
}
