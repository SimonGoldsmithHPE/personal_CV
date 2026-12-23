import { LayerCaption } from "@/components/stack/LayerCaption";
import { RackStill } from "@/components/stack/RackStill";
import { StackTour } from "@/components/stack/StackTour";
import { contact, footer, layers, opening, person } from "@/content/site";

export default function Page() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to main content
      </a>

      <header className="site-header">
        <a href="#top" className="site-name">
          {person.name}
        </a>
        <nav aria-label="Main">
          <a href={`#${layers[0].id}`}>Career</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main id="main">
        <StackTour still={<RackStill />}>
          <section className="caption caption-opening" id="top">
            <h1 className="headline">
              {opening.headline.map((line) => (
                <span key={line}>{line} </span>
              ))}
            </h1>
            <p className="introduction">{opening.introduction}</p>
            <p className="actions">
              <a className="button" href="#contact">
                {opening.primaryAction}
              </a>
              <a className="button button-quiet" href={`#${layers[0].id}`}>
                {opening.secondaryAction}
              </a>
            </p>
          </section>
          {layers.map((layer) => (
            <LayerCaption key={layer.id} layer={layer} />
          ))}
        </StackTour>

        <section className="contact" id="contact" aria-labelledby="contact-title">
          <h2 id="contact-title" className="section-title">
            {contact.title}
          </h2>
          <p>{contact.introduction}</p>
          <p className="actions">
            <a className="button" href={person.linkedIn}>
              {contact.linkedInLabel}
            </a>
          </p>
        </section>
      </main>

      <footer className="site-footer">
        <p>{footer.disclaimer}</p>
      </footer>
    </>
  );
}
