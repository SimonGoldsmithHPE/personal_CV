import { skills, training, type LayerId } from "@/content/site";
import { Colleagues } from "./Colleagues";
import { Section } from "./Section";

export function Skills({ colour }: { colour: LayerId }) {
  return (
    <Section id="skills" title={skills.title} colour={colour}>
      <dl className="skills">
        {skills.groups.map(({ name, items }) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{items}</dd>
          </div>
        ))}
      </dl>
      <div className="training">
        <h3 className="list-title">{training.title}</h3>
        <ul className="dated">
          {training.items.map(({ name, detail, year }) => (
            <li key={name}>
              <span className="year">{year}</span>
              <div>
                <strong>{name}</strong>
                <p>{detail}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <Colleagues />
    </Section>
  );
}
