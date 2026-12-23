import { contactForm } from "@/content/site";

/** The most characters each box accepts. */
export const LIMITS = { name: 100, email: 254, text: 5000 } as const;

export type Message = { name: string; email: string; text: string; wantsCv: boolean };
export type Problems = Partial<Record<keyof typeof LIMITS, string>>;

/** What became of a message. After a problem, what was typed comes back so that it isn't lost. */
export type Outcome =
  | { status: "ready" }
  | { status: "sent"; name: string; email: string }
  | { status: "invalid"; message: Message; problems: Problems }
  | { status: "failed"; message: Message; reason: string };

/** One @, a domain with at least one dot in it, and nothing that could mean two addresses. */
const EMAIL = /^[^\s@<>()[\]\\,;:"]+@([^\s@<>()[\]\\,;:".]+\.)+[^\s@<>()[\]\\,;:".]{2,}$/;

const text = (form: FormData, name: string) => {
  const value = form.get(name);
  // Browsers send each line break as two characters, which would count twice towards the limit.
  return typeof value === "string" ? value.replace(/\r\n/g, "\n").trim() : "";
};

/**
 * Reads the form, and finds anything that would stop it being sent. The browser and the server
 * both use this: the browser to answer at once, and the server because a browser can't be trusted.
 */
export function readMessage(form: FormData): { message: Message; problems: Problems } {
  const message: Message = {
    // A name goes into the subject of the email, so it has to be a single line.
    name: text(form, "name").replace(/\s+/g, " "),
    email: text(form, "email"),
    text: text(form, "text"),
    wantsCv: form.get("wantsCv") !== null,
  };
  const problems: Problems = {};
  if (!message.name) problems.name = contactForm.problems.name;
  if (!EMAIL.test(message.email)) problems.email = contactForm.problems.email;
  if (!message.text && !message.wantsCv) problems.text = contactForm.problems.message;
  for (const [field, limit] of Object.entries(LIMITS) as [keyof Problems, number][]) {
    if (message[field].length > limit) problems[field] = contactForm.problems.tooLong(limit);
  }
  return { message, problems };
}
