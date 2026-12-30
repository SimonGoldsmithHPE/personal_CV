import Link from "next/link";
import { PageCables } from "@/components/cabling/PageCables";
import { Addresses } from "@/components/print/Addresses";
import { KeepPlace } from "@/components/print/KeepPlace";
import { Contact } from "@/components/sections/Contact";
import { Economics } from "@/components/sections/Economics";
import { LatestPost } from "@/components/sections/LatestPost";
import { Presenting } from "@/components/sections/Presenting";
import { Skills } from "@/components/sections/Skills";
import { Tools } from "@/components/sections/Tools";
import { LayerCaption } from "@/components/stack/LayerCaption";
import { RackStill } from "@/components/stack/RackStill";
import { StackTour } from "@/components/stack/StackTour";
import { blogIsOpen } from "@/content/posts";
import { footer, layers, meta, navigation, opening, person } from "@/content/site";

/** One cable for each section below the rack, in the same order and colours as its layers. */
const cables = layers.map(({ id }) => id);

/** Tells search engines who the page is about, in the format they share (schema.org). */
const profile = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  mainEntity: {
    "@type": "Person",
    name: person.name,
    jobTitle: person.jobTitle,
    worksFor: { "@type": "Organization", name: layers[0].roles[0].employer },
    description: meta.description,
    image: `${meta.url}/images/photo-portrait.webp`,
    url: meta.url,
    sameAs: [person.linkedIn],
  },
};

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        // Every word in it is from this site’s own files. Escaping < stops any of them ending the script early.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profile).replace(/</g, "\\u003c") }}
      />

      <a className="skip-link" href="#main">
        {navigation.skip}
      </a>

      <header className="site-header">
        <a href="#top" className="site-name">
          {person.name}
        </a>
        <nav aria-label="Main">
          <a href={`#${layers[0].id}`}>{navigation.career}</a>
          <a href="#skills">{navigation.skills}</a>
          {/* The blog is a page of its own. It joins the menu once there is something to read. */}
          {blogIsOpen && <Link href="/blog">{navigation.blog}</Link>}
          <a href="#contact">{navigation.contact}</a>
        </nav>
        <Addresses />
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

        <PageCables colours={cables}>
          <Economics colour={cables[0]} />
          <Presenting colour={cables[1]} />
          <Tools colour={cables[2]} />
          <Skills colour={cables[3]} />
          {/* No cable of its own: the one for the contact section passes it in the margin. */}
          <LatestPost />
          <Contact colour={cables[4]} />
        </PageCables>
      </main>

      <footer className="site-footer">
        <p>{footer.disclaimer}</p>
        <a href="#top">{navigation.backToTop}</a>
      </footer>
      <KeepPlace />
    </>
  );
}
