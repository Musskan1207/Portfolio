"use client";

import { CheckCircle2, Mail, MapPin, Phone, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { getCardClassName } from "@/lib/theme-utils";
import type { CardStyle, ProfileData } from "@/lib/types";

interface ContactSectionProps {
  profile: ProfileData;
  cardStyle: CardStyle;
  isDark: boolean;
}

export function ContactSection({ profile, cardStyle, isDark }: ContactSectionProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [feedback, setFeedback] = useState("");
  const cardCls = getCardClassName(cardStyle, isDark);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setFeedback("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
      if (!res.ok) {
        setStatus("error");
        setFeedback(data.error || "Unable to send message.");
        return;
      }
      setStatus("sent");
      setFeedback(data.message || "Message received!");
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch {
      setStatus("error");
      setFeedback("Network error while sending message. Please try again.");
    }
  }

  return (
    <section
      id="contact"
      className="border-t py-16 sm:py-20"
      style={{ borderColor: "var(--border-subtle)" }}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div
              className="font-mono-tech inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest"
              style={{ color: "var(--accent-primary)" }}
            >
              <Mail className="h-3.5 w-3.5" />
              <span>Direct Inbox</span>
            </div>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-tight">
              Let&apos;s Build Intelligent Systems
            </h2>
            <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
              Reach out for AI engineering internships, Hybrid-Search RAG architecture
              collaborations, hackathons, or research roles. Every submission goes straight
              into Muskan&apos;s CMS Inbox.
            </p>

            <div className="mt-6 space-y-3">
              <div
                className={`flex items-center gap-3 rounded-xl p-4 ${cardCls}`}
                style={{ backgroundColor: "var(--card-surface)" }}
              >
                <Mail className="h-4 w-4 shrink-0" style={{ color: "var(--accent-primary)" }} />
                <div>
                  <div className="text-[11px] uppercase tracking-wider opacity-60">Email</div>
                  <a
                    href={`mailto:${profile.email}`}
                    className="text-sm font-semibold hover:underline"
                  >
                    {profile.email}
                  </a>
                </div>
              </div>

              <div
                className={`flex items-center gap-3 rounded-xl p-4 ${cardCls}`}
                style={{ backgroundColor: "var(--card-surface)" }}
              >
                <Phone className="h-4 w-4 shrink-0" style={{ color: "var(--accent-primary)" }} />
                <div>
                  <div className="text-[11px] uppercase tracking-wider opacity-60">Phone</div>
                  <div className="text-sm font-semibold">{profile.phone}</div>
                </div>
              </div>

              <div
                className={`flex items-center gap-3 rounded-xl p-4 ${cardCls}`}
                style={{ backgroundColor: "var(--card-surface)" }}
              >
                <MapPin className="h-4 w-4 shrink-0" style={{ color: "var(--accent-primary)" }} />
                <div>
                  <div className="text-[11px] uppercase tracking-wider opacity-60">
                    Location
                  </div>
                  <div className="text-sm font-semibold">{profile.location}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className={`rounded-2xl p-6 sm:p-8 ${cardCls}`}
              style={{ backgroundColor: "var(--card-surface)" }}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold">Your Name</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Dr. Ananya Sharma"
                    className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none focus:ring-2"
                    style={{
                      borderColor: "var(--border-subtle)",
                      backgroundColor: "var(--bg-surface)",
                      color: "var(--text-primary)",
                    }}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none focus:ring-2"
                    style={{
                      borderColor: "var(--border-subtle)",
                      backgroundColor: "var(--bg-surface)",
                      color: "var(--text-primary)",
                    }}
                  />
                </div>
              </div>

              <div className="mt-4">
                <label className="mb-1.5 block text-xs font-semibold">Subject</label>
                <input
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="AI Engineering Internship / RAG Architecture Inquiry"
                  className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none focus:ring-2"
                  style={{
                    borderColor: "var(--border-subtle)",
                    backgroundColor: "var(--bg-surface)",
                    color: "var(--text-primary)",
                  }}
                />
              </div>

              <div className="mt-4">
                <label className="mb-1.5 block text-xs font-semibold">Message</label>
                <textarea
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share details about the opportunity, project, or collaboration..."
                  className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none focus:ring-2"
                  style={{
                    borderColor: "var(--border-subtle)",
                    backgroundColor: "var(--bg-surface)",
                    color: "var(--text-primary)",
                  }}
                />
              </div>

              {status === "sent" && (
                <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{feedback}</span>
                </div>
              )}

              {status === "error" && (
                <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-600 dark:text-rose-300">
                  {feedback}
                </div>
              )}

              <button
                type="submit"
                disabled={status === "sending"}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-95 disabled:opacity-60 sm:w-auto"
                style={{
                  background:
                    "linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))",
                }}
              >
                <Send className="h-4 w-4" />
                <span>{status === "sending" ? "Sending..." : "Send Message"}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
