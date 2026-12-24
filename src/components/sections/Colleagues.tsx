"use client";

import { useEffect, useRef } from "react";
import { colleagues } from "@/content/site";
import { MOTION_ALLOWED } from "../stack/media";

/** Where the blades stand side by side. Keep in step with sections.css. */
const SIDE_BY_SIDE = "(min-width: 64rem)";

/**
 * What colleagues say, as a chassis of blade servers. Each colleague has a blade, and one is open
 * at a time. The browser itself does the opening and closing, so this works without scripts.
 */
export function Colleagues() {
  const chassis = useRef<HTMLDivElement>(null);

  // The first blade slides open as the chassis comes into view, which shows that they open.
  useEffect(() => {
    if (!window.matchMedia(`${SIDE_BY_SIDE} and ${MOTION_ALLOWED}`).matches) return;
    const first = chassis.current!.querySelector("details")!;
    if (!first.open || chassis.current!.getBoundingClientRect().top < window.innerHeight) return;
    first.open = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        // Someone may have opened another in the meantime.
        if (!chassis.current?.querySelector("details[open]")) first.open = true;
      },
      { threshold: 0.6 },
    );
    observer.observe(chassis.current!);
    return () => {
      observer.disconnect();
      first.open = true;
    };
  }, []);

  return (
    <div className="colleagues">
      <h3 className="list-title">{colleagues.title}</h3>
      <div ref={chassis} className="chassis">
        {colleagues.quotes.map(({ role, place, text }, index) => (
          <details key={role} name="colleagues" className="blade" open={index === 0}>
            <summary>
              <span className="blade-face">
                <span className="blade-role">{role}</span>
              </span>
            </summary>
            <figure>
              <blockquote>“{text}”</blockquote>
              <figcaption>
                <strong>{role}</strong>
                <span>{place}</span>
              </figcaption>
            </figure>
          </details>
        ))}
      </div>
    </div>
  );
}
