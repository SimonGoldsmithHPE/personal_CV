import { economics, type LayerId } from "@/content/site";
import { TokenFigure } from "../tokens/TokenFigure";
import { Section } from "./Section";

export function Economics({ colour }: { colour: LayerId }) {
  const { title, paragraphs, quote } = economics;
  return (
    <Section
      id="tokenomics"
      title={title}
      colour={colour}
      introduction={
        <>
          {paragraphs.map((paragraph) => (
            <p key={paragraph} className="lead">
              {paragraph}
            </p>
          ))}
          <figure className="quote">
            <blockquote>{quote.text}</blockquote>
            <figcaption>
              {quote.source}. <a href={quote.href}>{quote.linkLabel}</a>
            </figcaption>
          </figure>
        </>
      }
    >
      <TokenFigure />
    </Section>
  );
}
