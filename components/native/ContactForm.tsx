"use client";

import { useState } from "react";

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/_site/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const body = await res.json().catch(() => ({ ok: false }));
      if (!res.ok || !body.ok) throw new Error(body.error || "failed");
      form.reset();
      setStatus("sent");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error && err.message === "invalid"
        ? "Please give your name, an email address and a message."
        : "The message did not go through. Please try again, or email us directly.");
    }
  }

  return (
    <form className="av-form" data-shipsite-contact onSubmit={onSubmit} noValidate={false}>
      <label>Name<input name="name" autoComplete="name" required maxLength={200} /></label>
      <label>Email<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
      <label>Topic
        <select name="topic" defaultValue="general">
          <option value="general">General question</option>
          <option value="bug">Something is not working</option>
          <option value="feature">A style or feature I would like</option>
          <option value="copyright">Copyright or takedown</option>
          <option value="privacy">Privacy request</option>
        </select>
      </label>
      <label>Message<textarea name="message" rows={6} required maxLength={20000} /></label>
      <input className="av-hp" tabIndex={-1} autoComplete="off" name="website" aria-hidden="true" />
      <div>
        <button className="av-btn" type="submit" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Send message"}
        </button>
      </div>
      <p data-shipsite-status role="status" aria-live="polite" className="av-status">
        {status === "sending"
          ? "Sending…"
          : status === "sent"
            ? "Thank you. Your message is on its way and we answer within two working days."
            : status === "error"
              ? error
              : ""}
      </p>
    </form>
  );
}
