import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { PostFront } from "@/components/blog/PostFront";
import { posts } from "@/content/posts";
import { blog, meta, person } from "@/content/site";

const title = `${blog.title.join(" ")}. ${person.name}`;

export const metadata: Metadata = {
  title,
  description: blog.description,
  alternates: { canonical: "/blog", types: { "application/rss+xml": "/blog/feed.xml" } },
  openGraph: {
    type: "website",
    locale: "en_GB",
    url: "/blog",
    siteName: person.name,
    title,
    description: blog.description,
    images: [{ url: "/images/share.jpg", width: 1200, height: 630, alt: meta.shareImageDescription }],
  },
};

/** Tells search engines that this is a blog, who writes it and what is in it (schema.org). */
const listing = {
  "@context": "https://schema.org",
  "@type": "Blog",
  name: blog.feedTitle,
  description: blog.description,
  url: `${meta.url}/blog`,
  inLanguage: "en-GB",
  author: { "@type": "Person", name: person.name, url: meta.url },
  blogPost: posts.map((post) => ({
    "@type": "BlogPosting",
    headline: post.title.join(" "),
    datePublished: post.published,
    url: `${meta.url}/blog/${post.slug}`,
  })),
};

/** The list of posts. The newest stands first and tallest, like the top unit of a rack. */
export default function BlogPage() {
  const [latest, ...earlier] = posts;
  // The layout says the same, but Next.js draws this page at the same time, not after it.
  if (!latest) notFound();
  return (
    <main id="main" className="blog-main">
      <script
        type="application/ld+json"
        // Every word in it is from this site’s own files. Escaping < stops any of them ending the script early.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(listing).replace(/</g, "\\u003c") }}
      />
      <div className="section-heading blog-heading" style={{ "--fibre": "var(--color-fibre-ai)" } as CSSProperties}>
        <span className="plug" aria-hidden="true" />
        <h1 className="section-title">
          {blog.title.map((line) => (
            <span key={line}>{line} </span>
          ))}
        </h1>
      </div>
      <p className="lead">{blog.introduction}</p>

      <ol className="panels posts" aria-label={blog.latest}>
        <PostFront post={latest} latest />
      </ol>
      {earlier.length > 0 && (
        <>
          <h2 className="list-title posts-title" id="earlier-posts">
            {blog.earlier}
          </h2>
          <ol className="panels posts" aria-labelledby="earlier-posts">
            {earlier.map((post) => (
              <PostFront key={post.slug} post={post} />
            ))}
          </ol>
        </>
      )}
    </main>
  );
}
