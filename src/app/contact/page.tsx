"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Mail, MessageSquare, Send, ExternalLink } from "lucide-react";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("General inquiry");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "success" | "saved_no_email" | "error" | "unconfigured">("idle");

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("topic") === "Website feedback") {
      setTopic("Website feedback");
    }
  }, []);

  const emailFallback = `mailto:anwarrayyan8979@gmail.com?subject=${encodeURIComponent(topic)}&body=${encodeURIComponent(`Name: ${name}\nEmail: ${email}\nInquiry: ${topic}\n\n${message}`)}`;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (website.trim()) return;
    const base = process.env.NEXT_PUBLIC_API_BASE_URL ?? (process.env.NEXT_PUBLIC_API_PROXY_ENABLED === "true" ? "" : null);
    if (base === null) { setState("unconfigured"); return; }
    setState("sending");
    try {
      const response = await fetch(base.replace(/\/$/, "") + "/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, topic, message, website }),
      });
      if (!response.ok) throw new Error("Request failed");
      const result = await response.json() as { notification_status?: string };
      setState(result.notification_status === "sent" ? "success" : "saved_no_email");
      setName(""); setEmail(""); setTopic("General inquiry"); setMessage("");
    } catch { setState("error"); }
  }

  return (
    <main className="profile-shell contact-page">
      <Link href="/" className="profile-back">← Back to R-Alpha</Link>
      <div className="profile-kicker">R-ALPHA · GET IN TOUCH</div>
      <h1>Let&apos;s talk.</h1>
      <p className="profile-intro">For general questions, project information, collaboration proposals or website feedback, use this form. Messages are stored in the admin contact inbox. Website feedback is labelled separately. Email notifications are sent when SMTP delivery is configured.</p>
      <div className="contact-layout">
        <section className="contact-details">
          <h2>Start a conversation</h2>
          <p>Choose the subject that best describes your message. Please do not submit sensitive personal or financial information.</p>
          <a className="contact-method" href="tel:+919084166707"><span className="contact-method-icon"><MessageSquare /></span><span><small>CALL / WHATSAPP</small><strong>+91 90841 66707</strong></span></a>
          <a className="contact-method" href="mailto:anwarrayyan8979@gmail.com"><span className="contact-method-icon"><Mail /></span><span><small>EMAIL</small><strong>anwarrayyan8979@gmail.com</strong></span></a>
          <p className="contact-response-note">Submitted messages appear in the R-Alpha admin contact inbox when the API service is connected.</p>
        </section>
        <form className="contact-form" onSubmit={submit} aria-busy={state === "sending"}>
          <div aria-hidden="true" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>
            <label>Leave this field empty<input name="website" type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
          </div>
          <label>Your name<input value={name} onChange={(e) => setName(e.target.value)} required maxLength={100} minLength={2} placeholder="Full name" /></label>
          <label>Email address<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required maxLength={254} placeholder="you@example.com" /></label>
          <label>Inquiry type<select value={topic} onChange={(e) => setTopic(e.target.value)}><option>General inquiry</option><option>Website feedback</option><option>Partnership</option><option>Media</option><option>Careers</option><option>Investor discussion</option><option>Product or venture question</option></select></label>
          <label>Message<textarea value={message} onChange={(e) => setMessage(e.target.value)} required minLength={10} maxLength={3000} rows={5} placeholder="Share your feedback or message..." /></label>
          <button type="submit" disabled={state === "sending"}><Send size={16} />{state === "sending" ? "Sending…" : "Send message"}</button>
          {state === "sending" && <p className="form-notice form-pending-notice" role="status"><span className="pending-dot" /> Sending your message. It will only be marked received after the server confirms it.</p>}
          {state === "success" && <p className="form-notice" role="status">Your message was saved and an email notification was sent to the R-Alpha contact inbox.</p>}
          {state === "saved_no_email" && <p className="form-notice" role="status">Your message was saved in the R-Alpha admin contact inbox. Email notification is currently unavailable, but your message has been received.</p>}
          {state === "unconfigured" && <div className="form-notice" role="status">The message service is currently offline. Your message has not been sent.<a className="email-fallback" href={emailFallback}><Mail size={14} /> Send by email instead <ExternalLink size={14} /></a></div>}
          {state === "error" && <div className="form-notice" role="alert">The message service could not be reached. Your message was not sent.<a className="email-fallback" href={emailFallback}><Mail size={14} /> Send by email instead <ExternalLink size={14} /></a></div>}
        </form>
      </div>
    </main>
  );
}
