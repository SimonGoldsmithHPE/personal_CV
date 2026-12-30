import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { Contents } from "@/components/blog/Contents";
import { longDate } from "@/components/blog/dates";
import { outlineOf } from "@/components/blog/outline";
import { proseFor } from "@/components/blog/prose";
import { SourceCards } from "@/components/blog/SourceCards";
import { cardsFor, lastChecked, Sources } from "@/components/blog/Sources";
import { findPost, posts } from "@/content/posts";
import { blog, meta, person } from "@/content/site";

/**
 * A post is all about one address, so there is nothing for Next.js to show before it knows which
 * post was asked for. The links to a post fetch the whole of it ahead of time instead.
 */
export const instant = false;

/**
 * One page for each post. Next.js needs at least one address to try the page out with when it
 * builds the site. Before the first post is published there is none, so one that leads nowhere
 * stands in for it.
 */
export function generateStaticParams() {
  return posts.length > 0 ? posts.map(({ slug }) => ({ slug })) : [{ slug: "not-yet" }];
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = findPost((await params).slug);
  if (!post) return {};
  const title = `${post.title.join(" ")}. ${person.name}`;
  const address = `/blog/${post.slug}`;
  return {
    title,
    description: post.summary,
    alternates: { canonical: address },
    // A draft is for the author’s eyes, so search engines are asked to leave it alone.
    robots: post.draft ? { index: false, follow: false } : undefined,
    openGraph: {
      type: "article",
      locale: "en_GB",
      url: address,
      siteName: person.name,
      title: post.title.join(" "),
      description: post.summary,
      publishedTime: post.published,
      modifiedTime: post.updated ?? post.published,
      authors: [person.name],
      images: [{ url: "/images/share.jpg", width: 1200, height: 630, alt: meta.shareImageDescription }],
    },
  };
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const post = findPost(slug);
  if (!post) notFound();

  const { default: Body } = await import(`@/content/posts/${slug}/body.mdx`);
  const topic = blog.topics[post.topic];
  const { headings, words, minutes } = outlineOf(slug);
  const checked = lastChecked(post);
  const place = posts.indexOf(post);
  // The list runs from newest to oldest, so the next post to read is the one before it in the list.
  const newer = posts[place - 1];
  const older = posts[place + 1];

  /** Tells search engines what the post is, who wrote it and what it rests on (schema.org). */
  const article = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title.join(" "),
    description: post.summary,
    datePublished: post.published,
    dateModified: post.updated ?? post.published,
    inLanguage: "en-GB",
    wordCount: words,
    articleSection: topic.name,
    mainEntityOfPage: `${meta.url}/blog/${post.slug}`,
    author: { "@type": "Person", name: person.name, url: meta.url },
    citation: post.sources.map((source) => ({
      "@type": "CreativeWork",
      name: source.title,
      url: source.url,
      publisher: { "@type": "Organization", name: source.publisher },
    })),
  };

  return (
    <main id="main" className="blog-main">
      <script
        type="application/ld+json"
        // Every word in it is from this site’s own files. Escaping < stops any of them ending the script early.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(article).replace(/</g, "\\u003c") }}
      />
      <article className="post" style={{ "--fibre": `var(--color-fibre-${topic.colour})` } as CSSProperties}>
        <p className="post-back">
          <Link href="/blog">{blog.allPosts}</Link>
        </p>
        {/* From the title down to the heading of the sources: the stretch that the cable in the margin runs along. */}
        <div className="post-run">
          <span className="post-cable" aria-hidden="true" />
          <header className="post-header">
            <div className="section-heading post-heading blog-heading">
              <span className="plug" aria-hidden="true" />
              <h1 className="section-title post-title">
                {post.title.map((line) => (
                  <span key={line}>{line} </span>
                ))}
              </h1>
            </div>
            <p className="lead post-summary">{post.summary}</p>
            {post.draft && <p className="post-draft">{blog.draft}</p>}
          </header>

          <div className="post-columns">
            <aside className="post-rail" aria-label={blog.sourceCount(post.sources.length)}>
              <div className="post-rail-inner">
                <dl className="post-facts">
                  <div>
                    <dt>{blog.published}</dt>
                    <dd>
                      <time dateTime={post.published}>{longDate(post.published)}</time>
                    </dd>
                  </div>
                  {post.updated && (
                    <div>
                      <dt>{blog.updated}</dt>
                      <dd>
                        <time dateTime={post.updated}>{longDate(post.updated)}</time>
                      </dd>
                    </div>
                  )}
                  <div>
                    <dt>{blog.topic}</dt>
                    <dd>
                      <span className="topic">{topic.name}</span>
                    </dd>
                  </div>
                  <div>
                    <dt>{blog.length}</dt>
                    <dd>{blog.readingTime(minutes)}</dd>
                  </div>
                  <div>
                    <dt>{blog.sources}</dt>
                    <dd>
                      <a href="#sources">{blog.sourceCount(post.sources.length)}</a>
                      {checked && <small>{blog.lastChecked(longDate(checked))}</small>}
                    </dd>
                  </div>
                </dl>
                <Contents title={blog.contents} headings={headings} last={{ id: "sources", text: blog.sources }} />
              </div>
            </aside>

            <div className="post-body">
              <section className="in-brief" aria-labelledby="in-brief-title">
                <h2 id="in-brief-title">{blog.inBrief}</h2>
                <ul className="marked">
                  {post.inBrief.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </section>
              <SourceCards sources={cardsFor(post)} labels={blog.card}>
                <div className="prose">
                  <Body components={proseFor(post)} />
                </div>
              </SourceCards>
            </div>
          </div>

          {/* A small heading, because the cards in the text do the work. The cable still ends here. */}
          <div className="section-heading sources-heading" id="sources">
            <span className="plug" aria-hidden="true" />
            <h2 className="sources-title">{blog.sources}</h2>
          </div>
        </div>

        <Sources post={post} />

        {post.corrections && post.corrections.length > 0 && (
          <section className="corrections" aria-labelledby="corrections-title">
            <h2 className="list-title" id="corrections-title">
              {blog.corrections}
            </h2>
            <ul className="dated">
              {post.corrections.map(({ date, text }) => (
                <li key={date + text}>
                  <time className="year" dateTime={date}>
                    {longDate(date)}
                  </time>
                  <p>{text}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {(newer || older) && (
          <nav className="post-next" aria-label={blog.allPosts}>
            {newer && (
              <Link href={`/blog/${newer.slug}`} prefetch>
                <small>{blog.next}</small>
                <strong>{newer.title.join(" ")}</strong>
              </Link>
            )}
            {older && (
              <Link href={`/blog/${older.slug}`} prefetch>
                <small>{blog.previous}</small>
                <strong>{older.title.join(" ")}</strong>
              </Link>
            )}
          </nav>
        )}
      </article>
    </main>
  );
}
