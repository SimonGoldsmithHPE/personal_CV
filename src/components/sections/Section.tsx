import type { CSSProperties, ReactNode } from "react";
import type { LayerId } from "@/content/site";
import { SectionHeading } from "../cabling/SectionHeading";

type SectionProps = {
  id: string;
  title: string | readonly string[];
  /** The colour of the cable that plugs into this section. */
  colour: LayerId;
  /** Goes under the title, in the same column. */
  introduction?: ReactNode;
  children?: ReactNode;
};

/** One section of the page. On wide screens its text is on the left, and `children` on the right. */
export function Section({ id, title, colour, introduction, children }: SectionProps) {
  const headingId = `${id}-title`;
  return (
    <section
      className={`section section-${id}`}
      id={id}
      aria-labelledby={headingId}
      style={{ "--fibre": `var(--color-fibre-${colour})` } as CSSProperties}
    >
      <div className="section-text">
        <SectionHeading id={headingId} title={title} />
        {introduction}
      </div>
      {children}
    </section>
  );
}
