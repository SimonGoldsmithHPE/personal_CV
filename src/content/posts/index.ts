import { post as sampleHowSourcesAppear } from "./sample-how-sources-appear/post";
import type { Post } from "./types";

/**
 * Every post, in any order. To add one: make a folder for it with `post.ts` (its facts and sources)
 * and `body.mdx` (its text), then list it here.
 */
const everyPost: Post[] = [sampleHowSourcesAppear];

/**
 * Drafts are for working on the site. The live site never shows them, and a production build only
 * includes them when it is asked to with SHOW_DRAFTS=1, for a last look before publishing.
 */
const showDrafts = process.env.NODE_ENV !== "production" || process.env.SHOW_DRAFTS === "1";

/** The posts a visitor can read, newest first. */
export const posts: readonly Post[] = everyPost
  .filter((post) => showDrafts || !post.draft)
  .sort((a, b) => b.published.localeCompare(a.published));

/** Until the first post is published there is no blog to visit, and nothing in the menu leads to one. */
export const blogIsOpen = posts.length > 0;

export const findPost = (slug: string) => posts.find((post) => post.slug === slug);
