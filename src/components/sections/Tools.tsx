import { built, type LayerId } from "@/content/site";
import { Section } from "./Section";
import { TimeSaved } from "./TimeSaved";
import { Tool } from "./Tool";

export function Tools({ colour }: { colour: LayerId }) {
  const introduction = built.introduction.map((paragraph) => (
    <p key={paragraph} className="lead">
      {paragraph}
    </p>
  ));
  return (
    <Section id="tools" title={built.title} colour={colour} introduction={introduction}>
      <div className="tools">
        <div className="panels">
          {built.items.map((item) => (
            <Tool key={item.id} {...item} />
          ))}
        </div>
        <TimeSaved />
      </div>
    </Section>
  );
}
