"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { CONTACT_INFO } from "@/lib/homepage-data";
import {
  ArrowRightIcon,
  InfoIcon,
  MailIcon,
  PhoneIcon,
  ShieldCheckIcon,
} from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface ContactFormValues {
  name: string;
  email: string;
  subject: string;
  message: string;
}

type ContactFormErrors = Partial<Record<keyof ContactFormValues, string>>;

const INITIAL_VALUES: ContactFormValues = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateContactForm(values: ContactFormValues): ContactFormErrors {
  const errors: ContactFormErrors = {};

  if (!values.name.trim() || values.name.trim().length < 2) {
    errors.name = "Please enter your full name (at least 2 characters).";
  }

  if (!values.email.trim() || !EMAIL_REGEX.test(values.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }

  if (!values.subject.trim() || values.subject.trim().length < 3) {
    errors.subject = "Please enter a brief subject (at least 3 characters).";
  }

  if (!values.message.trim() || values.message.trim().length < 10) {
    errors.message = "Please enter a message of at least 10 characters.";
  }

  return errors;
}

export function ContactSection() {
  const [values, setValues] = useState<ContactFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState("");
  const [submitError, setSubmitError] = useState("");

  const handleFieldChange = (field: keyof ContactFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (submitSuccess) {
      setSubmitSuccess("");
    }
    if (submitError) {
      setSubmitError("");
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const validationErrors = validateContactForm(values);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSubmitSuccess("");
      setSubmitError("");
      return;
    }

    setErrors({});
    setSubmitSuccess("");
    setSubmitError("");
    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/api/contact`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          subject: values.subject.trim(),
          message: values.message.trim(),
        }),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.message || "Failed to send your message. Please try again."
        );
      }

      setValues(INITIAL_VALUES);
      setSubmitSuccess(
        "Thanks for reaching out. Our team has received your message and will get back to you soon."
      );
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Failed to send your message. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = (hasError: boolean, extra = "") =>
    `input-field ${extra} ${hasError ? "[border-color:#B91C35] [background:#FFFAFA]" : ""}`;

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="border-t border-mist bg-ivory py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          {/* ── Context & guidance ── */}
          <Reveal className="lg:col-span-5">
            <p className="eyebrow flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="inline-block h-px w-6 bg-crimson/60"
              />
              Get in Touch
            </p>
            <h2
              id="contact-heading"
              className="display-heading mt-3 text-3xl sm:text-4xl"
            >
              Questions or community support
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted">
              Reach out regarding donor coordination, blood drive
              partnerships, or platform feedback. Our team reads every message
              and replies as quickly as possible.
            </p>

            <div className="mt-8 space-y-4">
              <div className="card flex items-start gap-3.5 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-card-hover)]">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blush text-crimson">
                  <MailIcon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-ink">
                    Email Us
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    For general inquiries and partnerships:
                  </p>
                  <a
                    href={`mailto:${CONTACT_INFO.email}`}
                    className="link-underline mt-1 inline-block text-sm font-semibold text-crimson"
                  >
                    {CONTACT_INFO.email}
                  </a>
                </div>
              </div>

              <div className="card flex items-start gap-3.5 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-card-hover)]">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blush text-crimson">
                  <PhoneIcon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-ink">
                    Contact Number
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    Call our helpline: {CONTACT_INFO.hours}
                  </p>
                  <a
                    href={CONTACT_INFO.phoneHref}
                    className="link-underline mt-1 inline-block font-display text-base font-semibold text-crimson"
                  >
                    {CONTACT_INFO.phone}
                  </a>
                </div>
              </div>

              <div className="card flex items-start gap-3.5 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-card-hover)]">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blush text-crimson">
                  <ShieldCheckIcon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-ink">
                    Looking for urgent blood support?
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    Use{" "}
                    <Link
                      href="/search"
                      className="link-underline font-semibold text-crimson"
                    >
                      Search Donors
                    </Link>{" "}
                    or visit{" "}
                    <Link
                      href="/donation-requests"
                      className="link-underline font-semibold text-crimson"
                    >
                      Donation Requests
                    </Link>{" "}
                    directly instead of waiting on a general contact inquiry.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          {/* ── Contact form ── */}
          <Reveal delay={120} className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="card rounded-3xl p-6 shadow-[var(--shadow-card-hover)] sm:p-8"
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="field-label">
                    Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder="Your full name"
                    value={values.name}
                    onChange={(event) =>
                      handleFieldChange("name", event.target.value)
                    }
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={
                      errors.name ? "contact-name-error" : undefined
                    }
                    className={inputClass(Boolean(errors.name))}
                  />
                  {errors.name ? (
                    <p
                      id="contact-name-error"
                      className="mt-1.5 text-xs font-medium text-crimson"
                    >
                      {errors.name}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="contact-email" className="field-label">
                    Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={values.email}
                    onChange={(event) =>
                      handleFieldChange("email", event.target.value)
                    }
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={
                      errors.email ? "contact-email-error" : undefined
                    }
                    className={inputClass(Boolean(errors.email))}
                  />
                  {errors.email ? (
                    <p
                      id="contact-email-error"
                      className="mt-1.5 text-xs font-medium text-crimson"
                    >
                      {errors.email}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="mt-5">
                <label htmlFor="contact-subject" className="field-label">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  placeholder="How can we help?"
                  value={values.subject}
                  onChange={(event) =>
                    handleFieldChange("subject", event.target.value)
                  }
                  aria-invalid={Boolean(errors.subject)}
                  aria-describedby={
                    errors.subject ? "contact-subject-error" : undefined
                  }
                  className={inputClass(Boolean(errors.subject))}
                />
                {errors.subject ? (
                  <p
                    id="contact-subject-error"
                    className="mt-1.5 text-xs font-medium text-crimson"
                  >
                    {errors.subject}
                  </p>
                ) : null}
              </div>

              <div className="mt-5">
                <label htmlFor="contact-message" className="field-label">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  placeholder="Write your question or inquiry..."
                  value={values.message}
                  onChange={(event) =>
                    handleFieldChange("message", event.target.value)
                  }
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={
                    errors.message ? "contact-message-error" : undefined
                  }
                  className={`${inputClass(Boolean(errors.message))} resize-y`}
                />
                {errors.message ? (
                  <p
                    id="contact-message-error"
                    className="mt-1.5 text-xs font-medium text-crimson"
                  >
                    {errors.message}
                  </p>
                ) : null}
              </div>

              {submitSuccess ? (
                <div
                  role="status"
                  className="animate-fade-up mt-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm"
                >
                  <ShieldCheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  <div>
                    <p className="font-semibold text-emerald-800">
                      Message sent
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-emerald-700">
                      {submitSuccess}
                    </p>
                  </div>
                </div>
              ) : null}

              {submitError ? (
                <div
                  role="alert"
                  className="animate-fade-up mt-5 flex items-start gap-3 rounded-xl border border-[#F0C4CB] bg-[#FDECEE] px-4 py-3.5 text-sm"
                >
                  <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-crimson" />
                  <div>
                    <p className="font-semibold text-crimson">
                      Message not sent
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-crimson/90">
                      {submitError} You can also email us directly at{" "}
                      {CONTACT_INFO.email}.
                    </p>
                  </div>
                </div>
              ) : null}

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-muted">
                  We usually reply within 1–2 working days.
                </p>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn btn-primary group disabled:opacity-60"
                >
                  <span>{isSubmitting ? "Sending…" : "Send Message"}</span>
                  {isSubmitting ? (
                    <span
                      aria-hidden="true"
                      className="h-4 w-4 animate-spin-slow rounded-full border-2 border-white/40 border-t-white"
                    />
                  ) : (
                    <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  )}
                </button>
              </div>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
