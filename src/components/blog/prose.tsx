import type { MDXComponents } from "mdx/types";
import { isValidElement, type ReactNode } from "react";
import type { Post } from "@/content/posts/types";
import { Cite } from "./Cite";
import { Figure } from "./figures/Figure";
import { slugOf } from "./outline";

/** The words inside a heading, without whatever marks them up. */
const textOf = (node: ReactNode): string => {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return "";
};

/**
 * What a post’s text is built from. Markdown’s own elements get the site’s styles from `.prose` in
 * blog.css. These are the extra pieces a post can use by name, and the few elements that need more
 * than a style.
 */
export const proseFor = (post: Post): MDXComponents => ({
  /** <Cite id="…" /> is the number of one of this post’s sources. */
  Cite: ({ id }: { id: string }) => <Cite id={id} post={post} />,

  /** <Figure title="…" note="…" sources={["…"]}>…</Figure> frames a figure and says where its numbers come from. */
  Figure: ({ title, note, sources, children }: { title: string; note?: string; sources?: string[]; children: ReactNode }) => (
    <Figure title={title} note={note} sources={sources} post={post}>
      {children}
    </Figure>
  ),

  /** <Aside>…</Aside> is something beside the argument: where a figure comes from, or what it leaves out. */
  Aside: ({ children }: { children: ReactNode }) => <aside className="aside">{children}</aside>,

  // A main heading has an address, so that the list of contents can lead to it.
  h2: ({ children }) => <h2 id={slugOf(textOf(children))}>{children}</h2>,

  // A table may be wider than a phone, so it gets a box of its own to scroll in.
  table: (props) => (
    <div className="table">
      <table {...props} />
    </div>
  ),

  // A link in the text goes to another site unless it starts with a slash or a hash.
  a: ({ href = "", children, ...rest }) =>
    /^[/#]/.test(href) ? (
      <a href={href} {...rest}>
        {children}
      </a>
    ) : (
      <a href={href} rel="noopener" {...rest}>
        {children}
      </a>
    ),
});
