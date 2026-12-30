import type { MDXComponents } from "mdx/types";

/**
 * Next.js needs this file before it will build anything written in MDX. The blog gives each post
 * its own set of components when it shows it (see src/components/blog/prose.tsx), because a source
 * number has to know which post it is in. So there is nothing to add here for every file.
 */
const components: MDXComponents = {};

export function useMDXComponents(): MDXComponents {
  return components;
}
