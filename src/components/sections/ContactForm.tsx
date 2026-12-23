"use client";

import { useActionState, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { LIMITS, readMessage, type Outcome, type Problems } from "@/contact/message";
import { sendMessage } from "@/contact/send";
import { contactForm } from "@/content/site";

const READY: Outcome = { status: "ready" };

/** Where the page opens again when the form is sent without scripts. */
const HERE = "/#contact";

/** Sends the form. If the site can’t be reached, what was typed stays on the page. */
const sendSafely: typeof sendMessage = async (previous, form) => {
  try {
    return await sendMessage(previous, form);
  } catch {
    return { status: "failed", message: readMessage(form).message, reason: contactForm.problems.lost };
  }
};
/** The server needs the action itself, or the form it draws would only work with scripts. */
const action = typeof window === "undefined" ? sendMessage : sendSafely;

type FieldProps = {
  name: keyof typeof LIMITS;
  label: string;
  value: string | undefined;
  problem: string | undefined;
  type?: "text" | "email";
  autoComplete?: string;
  autoFocus?: boolean;
};

function Field({ name, label, value, problem, type, ...rest }: FieldProps) {
  const problemId = `contact-${name}-problem`;
  const shared = {
    id: `contact-${name}`,
    name,
    defaultValue: value,
    "aria-invalid": problem ? true : undefined,
    "aria-describedby": problem ? problemId : undefined,
  } as const;
  return (
    <div className="field">
      <label htmlFor={shared.id}>{label}</label>
      {type ? <input {...shared} {...rest} type={type} required /> : <textarea {...shared} rows={5} />}
      {problem ? (
        <p id={problemId} className="problem">
          {problem}
        </p>
      ) : null}
    </div>
  );
}

function Sent({ name, email, onAgain }: { name: string; email: string; onAgain: () => void }) {
  const confirmation = useRef<HTMLDivElement>(null);
  // The button that was pressed has gone, so move keyboard and screen reader users to the result.
  useEffect(() => confirmation.current?.focus({ preventScroll: true }), []);
  return (
    <div ref={confirmation} className="sent" tabIndex={-1} role="status">
      <h3>{contactForm.sentTitle}</h3>
      <p>{contactForm.sentText(name, email)}</p>
      {/* Without scripts, this opens the page again with an empty form. */}
      <form
        action={HERE}
        onSubmit={(event) => {
          event.preventDefault();
          onAgain();
        }}
      >
        <button className="button button-quiet">{contactForm.another}</button>
      </form>
    </div>
  );
}

type BlankFormProps = {
  linkedIn: ReactNode;
  /** Whether the visitor asked for another form, so is ready to type in it. */
  again: boolean;
  onAgain: () => void;
};

function BlankForm({ linkedIn, again, onAgain }: BlankFormProps) {
  const [outcome, send, sending] = useActionState(action, READY, HERE);
  const [found, setFound] = useState<Problems>();

  if (outcome.status === "sent") return <Sent name={outcome.name} email={outcome.email} onAgain={onAgain} />;

  // Answer at once if something is missing. The server checks again.
  const check = (event: FormEvent<HTMLFormElement>) => {
    if (sending) return event.preventDefault();
    const { problems } = readMessage(new FormData(event.currentTarget));
    const [first] = Object.keys(problems);
    setFound(first ? problems : undefined);
    if (!first) return;
    event.preventDefault();
    event.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  };

  const typed = outcome.status === "ready" ? undefined : outcome.message;
  const problems = found ?? (outcome.status === "invalid" && !sending ? outcome.problems : {});
  return (
    <form className="contact-form" action={send} onSubmit={check} noValidate>
      <Field
        name="name"
        label={contactForm.name}
        value={typed?.name}
        problem={problems.name}
        type="text"
        autoComplete="name"
        autoFocus={again}
      />
      <Field
        name="email"
        label={contactForm.email}
        value={typed?.email}
        problem={problems.email}
        type="email"
        autoComplete="email"
      />
      <Field name="text" label={contactForm.message} value={typed?.text} problem={problems.text} />
      <label className="tick">
        <input type="checkbox" name="wantsCv" defaultChecked={typed?.wantsCv} />
        {contactForm.cv}
      </label>
      <label className="decoy" aria-hidden="true">
        {contactForm.leaveEmpty}
        <input name="reference" tabIndex={-1} autoComplete="off" />
      </label>
      <p className="actions">
        {/* Not "disabled", which would lose the visitor’s place on the page. */}
        <button className="button" aria-disabled={sending}>
          {sending ? contactForm.sending : contactForm.send}
        </button>
        {linkedIn}
      </p>
      {outcome.status === "failed" && !sending ? (
        <p className="problem" role="alert">
          {outcome.reason}
        </p>
      ) : null}
      <p className="privacy">{contactForm.privacy}</p>
    </form>
  );
}

/** Sends a message without leaving the page. It also works before the page's scripts have loaded. */
export function ContactForm({ linkedIn }: { linkedIn: ReactNode }) {
  const [round, setRound] = useState(1);
  return <BlankForm key={round} linkedIn={linkedIn} again={round > 1} onAgain={() => setRound(round + 1)} />;
}
