"use client";

import { useState, type FormEvent } from "react";
import { EMAIL } from "@/data/site";

// Public form key (web3forms.com). Without it, the form opens the visitor's email app.
const FORM_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;
type Status = "idle" | "sending" | "sent" | "mailapp" | "error";
const LABEL: Record<Status, string> = { idle: "Send message", sending: "Sending", sent: "Message sent", mailapp: "Send message", error: "Try again" };

export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const form = e.currentTarget, d = new FormData(form);
    const name = String(d.get("name")), email = String(d.get("email")), message = String(d.get("message"));
    const subject = `Portfolio contact from ${name}`;
    if (!FORM_KEY) {
      location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`${message}\n\n${name}\n${email}`)}`;
      setStatus("mailapp");
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ access_key: FORM_KEY, subject, botcheck: d.get("botcheck") === "on", name, email, message }),
      });
      const out = await res.json();
      if (!res.ok || !out.success) throw new Error(out.message);
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  return (
    <form onSubmit={submit} className="form">
      <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <label>Your name<input name="name" required autoComplete="name" /></label>
      <label>Your email<input name="email" type="email" required autoComplete="email" /></label>
      <label>Message<textarea name="message" required rows={4} /></label>
      <button className="btn" disabled={status === "sending"}>{LABEL[status]}</button>
      <p role="status" className="note">
        {status === "sent" && "Thank you. I will reply by email."}
        {status === "mailapp" && "Your email app should open with the message ready to send."}
        {status === "error" && `The message was not sent. Check your connection, or write to ${EMAIL}.`}
      </p>
    </form>
  );
}
