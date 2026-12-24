import { presenting, type LayerId } from "@/content/site";
import { Photo } from "./Photo";
import { Section } from "./Section";

/** What the two smaller photos have in common. */
const PORTRAIT = { widths: [480, 720, 960], size: [960, 1440] as [number, number], sizes: "(min-width: 64rem) 24vw, 45vw" };

export function Presenting({ colour }: { colour: LayerId }) {
  const { title, introduction, people, events, photos } = presenting;
  return (
    <Section id="presenting" title={title} colour={colour} introduction={<p className="lead">{introduction}</p>}>
      <div className="large-photo">
        <Photo
          name="roadshow"
          widths={[800, 1280]}
          size={[1280, 853]}
          sizes="(min-width: 64rem) 55vw, 100vw"
          {...photos.roadshow}
        />
      </div>
      <div className="people">
        <h3 className="list-title">{people.title}</h3>
        <ul className="marked">
          {people.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <figure className="photos">
        <Photo name="techjam-close-up" alt={photos.techjam.closeUp} {...PORTRAIT} />
        <Photo name="techjam-on-stage" alt={photos.techjam.onStage} {...PORTRAIT} />
        <figcaption>{photos.techjam.caption}</figcaption>
      </figure>
      <div className="events">
        <h3 className="list-title">{events.title}</h3>
        <ul className="dated">
          {events.items.map(({ year, name, detail }) => (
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
    </Section>
  );
}
