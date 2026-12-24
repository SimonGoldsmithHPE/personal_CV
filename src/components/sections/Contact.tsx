import { canReceiveMessages } from "@/contact/deliver";
import { contact, person, type LayerId } from "@/content/site";
import { Addresses } from "../print/Addresses";
import { ContactForm } from "./ContactForm";
import { Photo } from "./Photo";
import { Section } from "./Section";

/** The form is only offered once the site can deliver messages. LinkedIn is always there. */
export function Contact({ colour }: { colour: LayerId }) {
  const linkedIn = (style: string) => (
    <a className={style} href={person.linkedIn}>
      {contact.linkedInLabel}
    </a>
  );
  return (
    <Section
      id="contact"
      title={contact.title}
      colour={colour}
      introduction={
        <>
          <p className="lead">{contact.introduction}</p>
          <Addresses />
          {canReceiveMessages() ? (
            <ContactForm linkedIn={linkedIn("button button-quiet")} />
          ) : (
            <p className="actions">{linkedIn("button")}</p>
          )}
        </>
      }
    >
      <Photo name="portrait" widths={[900]} size={[900, 1125]} sizes="(min-width: 64rem) 47vw, 26rem" alt={contact.portraitDescription} />
    </Section>
  );
}
