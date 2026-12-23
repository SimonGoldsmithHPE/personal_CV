"use server";

import { headers } from "next/headers";
import { contactForm } from "@/content/site";
import { canReceiveMessages, deliver } from "./deliver";
import { accept } from "./limits";
import { readMessage, type Outcome } from "./message";

/** Handles the contact form. Anyone can call this directly, so nothing in it relies on the page. */
export async function sendMessage(_previous: Outcome, form: FormData): Promise<Outcome> {
  const { message, problems } = readMessage(form);
  if (Object.keys(problems).length > 0) return { status: "invalid", message, problems };

  const sent: Outcome = { status: "sent", name: message.name, email: message.email };
  // People can't see this box, so only a program fills it in. Let it believe that it succeeded.
  if (form.get("reference")) return sent;

  const failed = (reason: string): Outcome => ({ status: "failed", message, reason });
  if (!canReceiveMessages()) return failed(contactForm.problems.failed);

  const request = await headers();
  const visitor = request.get("x-real-ip") ?? request.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (!accept(visitor)) return failed(contactForm.problems.tooMany);

  return (await deliver(message)) ? sent : failed(contactForm.problems.failed);
}
