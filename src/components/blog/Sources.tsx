import { blog } from "@/content/site";
import type { Post, Source } from "@/content/posts/types";
import { longDate } from "./dates";
import type { CardSource } from "./SourceCards";

/** "www.example.com/report" as "example.com". */
const siteOf = (address: string) => new URL(address).hostname.replace(/^www\./, "");

const byOf = ({ publisher, author }: Source) => (author ? `${author}, ${publisher}` : publisher);

/** Each source with its words written out, ready for the card that opens beside its number. */
export const cardsFor = (post: Post): CardSource[] =>
  post.sources.map((source, place) => ({
    number: place + 1,
    title: source.title,
    by: byOf(source),
    url: source.url,
    site: siteOf(source.url),
    kind: blog.kinds[source.kind],
    published: source.published,
    checked: longDate(source.checked),
    where: source.where,
    interest: source.interest,
    note: source.note,
  }));

/** The day the most recently checked source was read. */
export const lastChecked = (post: Post) => post.sources.map(({ checked }) => checked).sort().at(-1);

/**
 * The list of a post’s sources, at its foot: each number with a link to what it stands for. The
 * card that opens from a number in the text says the rest.
 */
export function Sources({ post }: { post: Post }) {
  return (
    <ol className="sources">
      {post.sources.map((source, place) => (
        <li key={source.id} className="source" id={`source-${place + 1}`}>
          <a href={source.url} rel="noopener">
            {source.title}
          </a>{" "}
          <span className="source-by">{byOf(source)}</span>
        </li>
      ))}
    </ol>
  );
}
