"use client";

import { useEffect, useRef, useState } from "react";
import { MOTION_ALLOWED } from "../stack/media";

type PhotoProps = {
  /** Files are public/images/photo-<name>-<width>.avif, and photo-<name>.webp for older browsers. */
  name: string;
  widths: number[];
  size: [width: number, height: number];
  /** How wide it is shown, for the browser to choose a file. */
  sizes: string;
  alt: string;
  caption?: string;
};

/**
 * A photo that first shows through small holes, like the portrait on the rack door. As it scrolls
 * into view, the holes widen until nothing is left of the sheet in front, which is then removed.
 */
export function Photo({ name, widths, size: [width, height], sizes, alt, caption }: PhotoProps) {
  const frame = useRef<HTMLDivElement>(null);
  const [holes, setHoles] = useState<"small" | "open">();

  useEffect(() => {
    if (!window.matchMedia(MOTION_ALLOWED).matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setHoles(entry.isIntersecting ? "open" : "small");
        if (entry.isIntersecting) observer.disconnect();
      },
      { rootMargin: "0px 0px -22% 0px" },
    );
    observer.observe(frame.current!);
    return () => observer.disconnect();
  }, []);

  const Holder = caption ? "figure" : "div";
  return (
    <Holder className={`photo photo-${name}`}>
      <div ref={frame} className="photo-frame" data-holes={holes} onAnimationEnd={() => setHoles(undefined)}>
        <picture>
          <source
            type="image/avif"
            srcSet={widths.map((each) => `/images/photo-${name}-${each}.avif ${each}w`).join(", ")}
            sizes={sizes}
          />
          <img src={`/images/photo-${name}.webp`} alt={alt} width={width} height={height} loading="lazy" decoding="async" />
        </picture>
      </div>
      {caption ? <figcaption>{caption}</figcaption> : null}
    </Holder>
  );
}
