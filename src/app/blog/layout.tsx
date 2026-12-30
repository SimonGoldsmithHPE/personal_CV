import { notFound } from "next/navigation";
import { BlogFooter, BlogHeader } from "@/components/blog/BlogHeader";
import { blogIsOpen } from "@/content/posts";
import { footer, navigation } from "@/content/site";
import "./blog.css";

/**
 * What every blog page shares: the name and menu at the top, and the note at the foot about whose
 * views these are. Until the first post is published there is no blog, and its addresses don’t exist.
 */
export default function BlogLayout({ children }: LayoutProps<"/blog">) {
  if (!blogIsOpen) notFound();
  return (
    <>
      <a className="skip-link" href="#main">
        {navigation.skip}
      </a>
      <BlogHeader />
      {children}
      <BlogFooter disclaimer={footer.disclaimer} />
    </>
  );
}
