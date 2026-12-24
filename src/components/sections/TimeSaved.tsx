"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { built } from "@/content/site";
import { MOTION_ALLOWED } from "../stack/media";

/**
 * How long a job used to take and how long it takes now, as two cables on the same scale. Both are
 * drawn at the same speed as they come into view, so the second one is there at once.
 */
export function TimeSaved() {
  const { title, before, now } = built.saving;
  const figure = useRef<HTMLElement>(null);
  const [cables, setCables] = useState<"waiting" | "drawing">();

  useEffect(() => {
    if (!window.matchMedia(MOTION_ALLOWED).matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      setCables(entry.isIntersecting ? "drawing" : "waiting");
      if (entry.isIntersecting) observer.disconnect();
    });
    // By the time the last cable is in view, so is the first.
    observer.observe(figure.current!.lastElementChild!.lastElementChild!);
    return () => observer.disconnect();
  }, []);

  return (
    <figure ref={figure} className="saving" data-cables={cables}>
      <figcaption className="list-title">{title}</figcaption>
      {[before, now].map(({ time, when, from, to }) => (
        <div key={when} className="time" style={{ "--from": from / before.to, "--to": to / before.to } as CSSProperties}>
          <p>
            <strong>{time}</strong> {when}
          </p>
          <span className="time-cable" aria-hidden="true" />
        </div>
      ))}
    </figure>
  );
}
