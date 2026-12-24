import { opening } from "@/content/site";
import { WIDE } from "./media";

/** Sizes as saved by execution/render_stills.py. */
const WIDE_SIZE = 1200;
const NARROW_SIZE = 900;

function Still({ state, alt, first }: { state: "closed" | "opened"; alt: string; first?: boolean }) {
  return (
    <picture className={`still-${state}`}>
      {/* The whole rack goes on paper, however narrow the page. */}
      <source type="image/avif" media="print" srcSet={`/images/rack-${state}-wide.avif`} width={WIDE_SIZE} height={WIDE_SIZE} />
      <source
        type="image/avif"
        media={WIDE}
        srcSet={`/images/rack-${state}-wide.avif`}
        width={WIDE_SIZE}
        height={WIDE_SIZE}
      />
      <source type="image/avif" srcSet={`/images/rack-${state}-narrow.avif`} />
      <img
        src={`/images/rack-${state}-narrow.webp`}
        alt={alt}
        width={NARROW_SIZE}
        height={NARROW_SIZE}
        fetchPriority={first ? "high" : "auto"}
        loading={first ? "eager" : "lazy"}
      />
    </picture>
  );
}

/**
 * Pictures of the 3D rack, closed and separated. The closed one shows until the 3D scene is
 * ready. Both are used by visitors who never load that scene, such as those who have turned
 * motion off, and the second is only downloaded for them.
 */
export function RackStill() {
  return (
    <>
      <Still state="closed" alt={opening.imageDescription} first />
      <Still state="opened" alt={opening.openedImageDescription} />
    </>
  );
}
