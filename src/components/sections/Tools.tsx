import { built, type LayerId } from "@/content/site";
import { Section } from "./Section";

/** Each tool is shown as the front of a piece of rack equipment, with its name on the panel. */
export function Tools({ colour }: { colour: LayerId }) {
  return (
    <Section id="tools" title={built.title} colour={colour} introduction={<p className="lead">{built.introduction}</p>}>
      <ul className="panels">
        {built.items.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
    </Section>
  );
}
