"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import type { LayerId } from "@/content/site";
import { layCables } from "./lay";

/**
 * Wraps everything below the rack. The cables that tie the rack together carry on down the page,
 * and one plugs into the heading of each section.
 */
export function PageCables({ colours, children }: { colours: readonly LayerId[]; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => layCables(root.current!), []);
  return (
    <div ref={root} className="rest">
      <svg className="page-cables" aria-hidden="true">
        {colours.map((id) => (
          <g key={id} data-cable style={{ "--fibre": `var(--color-fibre-${id})` } as CSSProperties}>
            <path />
            <rect />
          </g>
        ))}
      </svg>
      {children}
    </div>
  );
}
