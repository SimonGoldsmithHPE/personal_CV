import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { notFound, person } from "@/content/site";

export const metadata: Metadata = { title: `${notFound.title.join(" ")}. ${person.name}` };

/** For an address that doesn’t exist. Its cable has come out of the socket. */
export default function NotFound() {
  return (
    <>
      <header className="site-header">
        <span className="site-name">{person.name}</span>
      </header>
      <main className="not-found" style={{ "--fibre": "var(--color-fibre-systems)" } as CSSProperties}>
        <div className="section-heading">
          <span className="plug" aria-hidden="true" />
          <h1 className="section-title">
            {notFound.title.map((line) => (
              <span key={line}>{line} </span>
            ))}
          </h1>
        </div>
        <p className="lead">{notFound.text}</p>
        <p className="actions">
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- This file goes out with the home page too, and a plain link adds no scripts to it. */}
          <a className="button" href="/">
            {notFound.action}
          </a>
        </p>
      </main>
    </>
  );
}
