import "server-only";
import { createHash } from "node:crypto";
import { person } from "@/content/site";
import type { Message } from "./message";

/** Whether the site has been connected to an email service. See .env.example. */
export const canReceiveMessages = () => Boolean(process.env.RESEND_API_KEY && process.env.CONTACT_EMAIL);

/** Emails a message to the owner of the site. Replying to that email answers the visitor. */
export async function deliver(message: Message): Promise<boolean> {
  const { name, email, text, wantsCv } = message;
  const body = JSON.stringify({
    from: process.env.CONTACT_FROM || "Website <onboarding@resend.dev>",
    to: process.env.CONTACT_EMAIL,
    reply_to: email,
    subject: wantsCv ? `CV request from ${name}` : `Website message from ${name}`,
    text: [
      `Name: ${name}`,
      `Email: ${email}`,
      `Would like your CV: ${wantsCv ? "yes" : "no"}`,
      "",
      text || "(No message)",
      "",
      `Sent with the contact form on ${person.name}’s website. Reply to this email to answer.`,
    ].join("\n"),
  });

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
        // Resend delivers one email for each key, so pressing Send again after a slow reply is safe.
        "Idempotency-Key": createHash("sha256").update(body).digest("hex"),
      },
      body,
      signal: AbortSignal.timeout(10_000),
    });
    if (response.ok) return true;
    // Say what went wrong in the logs, without anything the visitor typed.
    const { name: problem } = (await response.json().catch(() => ({}))) as { name?: string };
    console.error(`Contact form: Resend answered ${response.status} ${problem ?? ""}`);
  } catch (error) {
    console.error(`Contact form: couldn’t reach Resend (${error instanceof Error ? error.name : "unknown"})`);
  }
  return false;
}
