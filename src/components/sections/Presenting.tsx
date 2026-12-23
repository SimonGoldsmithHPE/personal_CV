import { presenting, type LayerId } from "@/content/site";
import { Photo } from "./Photo";
import { Section } from "./Section";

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
      <div className="photos">
        <Photo name="discover" widths={[457]} size={[457, 640]} sizes="22rem" {...photos.discover} />
        <Photo name="techjam" widths={[640]} size={[640, 480]} sizes="22rem" {...photos.techjam} />
      </div>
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
