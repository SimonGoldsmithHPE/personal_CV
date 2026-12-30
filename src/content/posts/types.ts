import type { LayerId } from "@/content/site";

/** What a post is mainly about. Each topic has its own cable colour. */
export type TopicId = "infrastructure" | "economics" | "sovereignty" | "strategy";

/**
 * What kind of thing a source is, so that a reader can weigh it. A vendor’s white paper and an
 * independent survey can both be right, but they are not the same kind of evidence.
 */
export type SourceKind =
  | "survey"
  | "standard"
  | "official"
  | "research"
  | "analyst"
  | "adviser"
  | "press"
  | "vendor"
  | "practitioner";

export type Source = {
  /** A short name for it in the text of the post, such as "uptime-2026". */
  id: string;
  title: string;
  /** Who published it. */
  publisher: string;
  author?: string;
  /** When it was published, written as the reader should see it: "July 2026". */
  published?: string;
  url: string;
  kind: SourceKind;
  /** The day the original was last read, as YYYY-MM-DD. */
  checked: string;
  /** Where in the source the figure or the quote is: "Page 10, figure 4". */
  where?: string;
  /** What its publisher sells, when that bears on what it says. */
  interest?: string;
  /** Anything else a careful reader should know about it. */
  note?: string;
};

export type Correction = {
  /** YYYY-MM-DD */
  date: string;
  text: string;
};

export type Post = {
  /** The last part of its address: /blog/one-rack. */
  slug: string;
  /** Each entry is one line of the title. */
  title: string[];
  /** One or two sentences under the title. Lists of posts and search engines show them too. */
  summary: string;
  topic: TopicId;
  /** YYYY-MM-DD */
  published: string;
  /** YYYY-MM-DD, if the post has changed since. */
  updated?: string;
  /** Two to four points for a reader in a hurry. */
  inBrief: string[];
  /** In the order they should be listed. A source is numbered by its place here. */
  sources: Source[];
  /** What has changed since it was published, newest first. */
  corrections?: Correction[];
  /** A draft is only shown while the site is being worked on, never on the live site. */
  draft?: boolean;
};

export type Topic = {
  name: string;
  /** One line on what it covers. */
  covers: string;
  /** The cable colour that posts on it share. */
  colour: LayerId;
};
