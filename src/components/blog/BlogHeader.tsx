import Link from "next/link";
import { blog, layers, navigation, person } from "@/content/site";
import { Addresses } from "../print/Addresses";

/**
 * The top of every blog page. It has the same name and menu as the home page, but the links lead
 * back there, because the career, the skills and the contact form are all on that one page.
 */
export function BlogHeader() {
  return (
    <header className="site-header">
      <Link href="/" className="site-name">
        {person.name}
      </Link>
      <nav aria-label="Main">
        <Link href={`/#${layers[0].id}`}>{navigation.career}</Link>
        <Link href="/#skills">{navigation.skills}</Link>
        <Link href="/blog" aria-current="page">
          {navigation.blog}
        </Link>
        <Link href="/#contact">{navigation.contact}</Link>
      </nav>
      <Addresses />
    </header>
  );
}

/** The foot of every blog page: whose views these are, and how to follow the blog. */
export function BlogFooter({ disclaimer }: { disclaimer: string }) {
  return (
    <footer className="site-footer">
      <p>{disclaimer}</p>
      <a href="/blog/feed.xml">{blog.feed}</a>
    </footer>
  );
}
