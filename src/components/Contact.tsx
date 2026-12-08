"use client";

import { useEffect, useRef, useState, type FocusEvent, type FormEvent } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Mail,
  Send,
} from "lucide-react";
import type { ProfileContent } from "@/lib/content";
import { GitHubIcon, LinkedInIcon } from "./Icons";
import { Section } from "./Section";
import { useToast } from "./Toast";

type FormStatus = "idle" | "submitting" | "success" | "error";

interface FieldErrors {
  name?: string;
  email?: string;
  message?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Contact({ profile }: { profile: ProfileContent }) {
  const { showToast } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<FormStatus>("idle");
  const [serverError, setServerError] = useState("");
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const hasDirectLinks = Boolean(
    profile.email || profile.github || profile.linkedin
  );

  const handleCopyEmail = async () => {
    if (!profile.email) return;
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      showToast("Email copied to clipboard", "success");
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 1500);
    } catch {
      showToast("Unable to copy email automatically", "error");
    }
  };

  const handleFieldFocus = (
    e: FocusEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    e.currentTarget.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const validateClient = (): FieldErrors => {
    const errors: FieldErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2 || trimmedName.length > 100) {
      errors.name = "Please enter your name (2 to 100 characters).";
    }
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = "Please enter a valid email address.";
    }
    if (trimmedMessage.length < 10 || trimmedMessage.length > 1000) {
      errors.message = "Message must be between 10 and 1000 characters.";
    }
    return errors;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError("");

    const errors = validateClient();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setStatus("idle");
      return;
    }

    setStatus("submitting");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
          honeypot,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        code?: string;
        fieldErrors?: FieldErrors;
      };

      if (!response.ok) {
        if (data.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        const errMsg =
          data.error ||
          "Could not send your message. Please use the direct email option below.";
        setServerError(errMsg);
        setStatus("error");
        showToast(
          data.code === "ENV_MISSING"
            ? "Use the email button below to send directly"
            : "Message delivery failed",
          data.code === "ENV_MISSING" ? "info" : "error"
        );
        return;
      }

      setStatus("success");
      setName("");
      setEmail("");
      setMessage("");
      setHoneypot("");
      setFieldErrors({});
      showToast("Message sent successfully", "success");
    } catch {
      setServerError(
        "Network error while sending message. Please try again later."
      );
      setStatus("error");
      showToast("Network error while sending message", "error");
    }
  };

  const mailtoSubject = encodeURIComponent(
    `Portfolio inquiry from ${name.trim() || "Visitor"}`
  );
  const mailtoBody = encodeURIComponent(message.trim());
  const mailtoHref = profile.email
    ? `mailto:${profile.email}?subject=${mailtoSubject}&body=${mailtoBody}`
    : "";

  return (
    <Section
      id="contact"
      eyebrow="07 / CONTACT"
      title="Get in Touch"
      subtitle="Open to Software Developer, SDE Intern, and Full Stack Developer opportunities."
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Direct channels */}
        <div className="min-w-0 space-y-6 lg:col-span-5">
          <div>
            <h3 className="text-xl font-semibold tracking-[-0.02em] text-text">
              Let&apos;s connect
            </h3>
            <p className="mt-2 max-w-[48ch] text-base leading-[1.7] text-muted">
              Based in {profile.location}. Reach out about engineering internships, full-stack roles, or technical collaborations.
            </p>
          </div>

          {hasDirectLinks ? (
            <div className="space-y-3">
              {profile.email ? (
                <div className="card-surface card-surface-hover flex min-h-[56px] items-center justify-between gap-2 p-2">
                  <a
                    href={`mailto:${profile.email}`}
                    className="flex min-h-[44px] min-w-0 flex-1 items-center gap-3.5 rounded-[12px] px-2 py-1 text-left transition duration-150 active:scale-[0.98]"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] border border-border bg-surface-2 text-accent-ink">
                      <Mail className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-mono text-[11px] uppercase tracking-wider text-subtle">
                        Email
                      </span>
                      <span className="block break-words text-sm font-medium text-text sm:text-base">
                        {profile.email}
                      </span>
                    </span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy email address"
                    className="inline-flex h-11 min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-[12px] border border-border bg-surface-2 px-3 text-xs font-medium text-muted transition duration-150 hover:border-border-hover hover:text-accent-ink active:scale-[0.98]"
                  >
                    {copied ? (
                      <>
                        <Check
                          className="h-4 w-4 text-emerald-500"
                          aria-hidden="true"
                        />
                        <span className="text-emerald-600 dark:text-emerald-400">
                          Copied
                        </span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              ) : null}

              {profile.linkedin ? (
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="card-surface card-surface-hover flex min-h-[56px] items-center justify-between gap-3 p-4 transition duration-150 active:scale-[0.98]"
                >
                  <span className="flex min-w-0 items-center gap-3.5">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] border border-border bg-surface-2 text-accent-ink">
                      <LinkedInIcon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-mono text-[11px] uppercase tracking-wider text-subtle">
                        LinkedIn
                      </span>
                      <span className="block break-words text-sm font-medium text-text sm:text-base">
                        linkedin.com/in/omjadhav9641
                      </span>
                    </span>
                  </span>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-subtle"
                    aria-hidden="true"
                  />
                </a>
              ) : null}

              {profile.github ? (
                <a
                  href={profile.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="card-surface card-surface-hover flex min-h-[56px] items-center justify-between gap-3 p-4 transition duration-150 active:scale-[0.98]"
                >
                  <span className="flex min-w-0 items-center gap-3.5">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] border border-border bg-surface-2 text-accent-ink">
                      <GitHubIcon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-mono text-[11px] uppercase tracking-wider text-subtle">
                        GitHub
                      </span>
                      <span className="block break-words text-sm font-medium text-text sm:text-base">
                        github.com/omjadhav9641
                      </span>
                    </span>
                  </span>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-subtle"
                    aria-hidden="true"
                  />
                </a>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Glass contact form card */}
        <div className="glass min-w-0 rounded-[20px] p-5 sm:p-8 lg:col-span-7">
          {status === "success" ? (
            <div className="relative z-10 flex min-h-[280px] flex-col items-center justify-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-500">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-text">
                Message sent
              </h3>
              <p className="mt-2 max-w-sm text-base text-muted">
                Thanks for reaching out. Your note has been delivered and I will get back to you soon.
              </p>
              <button
                type="button"
                onClick={() => setStatus("idle")}
                className="mt-6 inline-flex min-h-[44px] items-center rounded-[12px] border border-border-hover bg-surface px-4 text-sm font-medium text-text transition duration-150 hover:border-accent/40 hover:text-accent-ink active:scale-[0.98]"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="relative z-10 space-y-5"
            >
              {/* Honeypot field hidden from human users */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="contact-company">Company</label>
                <input
                  id="contact-company"
                  name="company"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              {/* Name field */}
              <div>
                <div className="relative">
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    enterKeyHint="next"
                    placeholder=" "
                    value={name}
                    onFocus={handleFieldFocus}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (fieldErrors.name) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          name: undefined,
                        }));
                      }
                    }}
                    aria-invalid={Boolean(fieldErrors.name)}
                    aria-describedby={
                      fieldErrors.name ? "contact-name-error" : undefined
                    }
                    className={`peer h-12 w-full rounded-[12px] border bg-surface/90 px-3.5 pt-5 pb-1 text-base text-text transition-colors duration-150 placeholder-shown:pt-3 focus:border-accent focus:bg-surface focus:outline-none ${
                      fieldErrors.name
                        ? "border-accent-ink"
                        : "border-border-hover"
                    }`}
                  />
                  <label
                    htmlFor="contact-name"
                    className="pointer-events-none absolute top-1.5 left-3.5 font-mono text-[11px] text-subtle transition-all duration-150 peer-placeholder-shown:top-3 peer-placeholder-shown:font-sans peer-placeholder-shown:text-base peer-placeholder-shown:text-muted peer-focus:top-1.5 peer-focus:font-mono peer-focus:text-[11px] peer-focus:text-accent-ink"
                  >
                    Name
                  </label>
                </div>
                {fieldErrors.name ? (
                  <p
                    id="contact-name-error"
                    role="alert"
                    className="mt-1.5 text-sm text-accent-ink"
                  >
                    {fieldErrors.name}
                  </p>
                ) : null}
              </div>

              {/* Email field */}
              <div>
                <div className="relative">
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    enterKeyHint="next"
                    required
                    placeholder=" "
                    value={email}
                    onFocus={handleFieldFocus}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldErrors.email) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          email: undefined,
                        }));
                      }
                    }}
                    aria-invalid={Boolean(fieldErrors.email)}
                    aria-describedby={
                      fieldErrors.email ? "contact-email-error" : undefined
                    }
                    className={`peer h-12 w-full rounded-[12px] border bg-surface/90 px-3.5 pt-5 pb-1 text-base text-text transition-colors duration-150 placeholder-shown:pt-3 focus:border-accent focus:bg-surface focus:outline-none ${
                      fieldErrors.email
                        ? "border-accent-ink"
                        : "border-border-hover"
                    }`}
                  />
                  <label
                    htmlFor="contact-email"
                    className="pointer-events-none absolute top-1.5 left-3.5 font-mono text-[11px] text-subtle transition-all duration-150 peer-placeholder-shown:top-3 peer-placeholder-shown:font-sans peer-placeholder-shown:text-base peer-placeholder-shown:text-muted peer-focus:top-1.5 peer-focus:font-mono peer-focus:text-[11px] peer-focus:text-accent-ink"
                  >
                    Email
                  </label>
                </div>
                {fieldErrors.email ? (
                  <p
                    id="contact-email-error"
                    role="alert"
                    className="mt-1.5 text-sm text-accent-ink"
                  >
                    {fieldErrors.email}
                  </p>
                ) : null}
              </div>

              {/* Message field */}
              <div>
                <div className="relative">
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    enterKeyHint="send"
                    required
                    placeholder=" "
                    value={message}
                    onFocus={handleFieldFocus}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (fieldErrors.message) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          message: undefined,
                        }));
                      }
                    }}
                    aria-invalid={Boolean(fieldErrors.message)}
                    aria-describedby={
                      fieldErrors.message ? "contact-message-error" : undefined
                    }
                    className={`peer w-full resize-y rounded-[12px] border bg-surface/90 px-3.5 pt-6 pb-2.5 text-base text-text transition-colors duration-150 placeholder-shown:pt-3.5 focus:border-accent focus:bg-surface focus:outline-none ${
                      fieldErrors.message
                        ? "border-accent-ink"
                        : "border-border-hover"
                    }`}
                  />
                  <label
                    htmlFor="contact-message"
                    className="pointer-events-none absolute top-2 left-3.5 font-mono text-[11px] text-subtle transition-all duration-150 peer-placeholder-shown:top-3.5 peer-placeholder-shown:font-sans peer-placeholder-shown:text-base peer-placeholder-shown:text-muted peer-focus:top-2 peer-focus:font-mono peer-focus:text-[11px] peer-focus:text-accent-ink"
                  >
                    Message (10–1000 chars)
                  </label>
                </div>
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  {fieldErrors.message ? (
                    <p
                      id="contact-message-error"
                      role="alert"
                      className="text-sm text-accent-ink"
                    >
                      {fieldErrors.message}
                    </p>
                  ) : (
                    <span />
                  )}
                  <span className="font-mono text-xs text-subtle">
                    {message.trim().length}/1000
                  </span>
                </div>
              </div>

              {status === "error" && serverError ? (
                <div
                  role="alert"
                  className="rounded-[12px] border border-accent/25 bg-accent-soft p-3.5 text-sm text-text"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertCircle
                      className="mt-0.5 h-4 w-4 shrink-0 text-accent-ink"
                      aria-hidden="true"
                    />
                    <div className="space-y-2.5">
                      <p>{serverError}</p>
                      {mailtoHref ? (
                        <a
                          href={mailtoHref}
                          className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] border border-accent/30 bg-surface px-3.5 py-2 text-xs font-medium text-accent-ink transition hover:border-accent active:scale-[0.98]"
                        >
                          <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Open Email App ({profile.email})</span>
                        </a>
                      ) : null}
                    </div>
                  </div>
                </div>
              ) : null}

              <button
                type="submit"
                disabled={status === "submitting"}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[12px] bg-btn-primary px-5 text-base font-medium text-btn-primary-fg shadow-sm transition duration-150 hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:text-sm"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>
                  {status === "submitting" ? "Sending..." : "Send Message"}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </Section>
  );
}
