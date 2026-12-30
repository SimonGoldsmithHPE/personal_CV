"use client";

import { useEffect, useState } from "react";
import type { Heading } from "./outline";

/**
 * The list of a post’s main headings, which stays beside the text on a wide screen. It marks the
 * part being read. Without scripts it is still a working list of links.
 */
export function Contents({ title, headings, last }: { title: string; headings: readonly Heading[]; last: Heading }) {
  const [reading, setReading] = useState<string | null>(null);
  const all = [...headings, last];

  useEffect(() => {
    const places = all.map(({ id }) => document.getElementById(id)).filter((place) => place !== null);
    if (places.length === 0) return;
    // The part being read is the last heading that has passed the upper third of the window.
    const find = () => {
      const line = window.innerHeight * 0.34;
      let current: string | null = null;
      for (const place of places) {
        if (place.getBoundingClientRect().top <= line) current = place.id;
      }
      setReading(current);
    };
    find();
    window.addEventListener("scroll", find, { passive: true });
    window.addEventListener("resize", find);
    return () => {
      window.removeEventListener("scroll", find);
      window.removeEventListener("resize", find);
    };
    // The headings of a post never change while it is on screen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <nav className="post-contents" aria-labelledby="contents-title">
      <h2 id="contents-title">{title}</h2>
      <ol>
        {all.map(({ id, text }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              className={id === last.id ? "contents-end" : undefined}
              aria-current={reading === id ? "location" : undefined}
            >
              {text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
