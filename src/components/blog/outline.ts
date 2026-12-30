import { readFileSync } from "node:fs";
import { join } from "node:path";

/** A heading inside a post, and the address of its place on the page. */
export type Heading = { id: string; text: string };

/** Words read in a minute. Slower than the usual figure, because these posts carry numbers. */
const PACE = 220;

/** Turns a heading into the last part of an address: "Who is speaking?" becomes "who-is-speaking". */
export const slugOf = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s-]+/g, "-");

/**
 * Reads the text of a post as it was written, to find its main headings and how long it takes to
 * read. The page itself is made from the same file by MDX; this only looks at the words.
 */
export function outlineOf(slug: string) {
  const written = readFileSync(join(process.cwd(), "src/content/posts", slug, "body.mdx"), "utf8");
  const headings: Heading[] = [];
  for (const [, text] of written.matchAll(/^## +(.+)$/gm)) {
    const plain = text.replace(/[*_`]/g, "").trim();
    headings.push({ id: slugOf(plain), text: plain });
  }
  // Leave out the components and the markings, which nobody reads.
  const words = written
    .replace(/<[^>]+>/g, " ")
    .replace(/[#*_`|>-]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  return { headings, words, minutes: Math.max(1, Math.round(words / PACE)) };
}
