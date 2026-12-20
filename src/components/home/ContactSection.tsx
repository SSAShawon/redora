"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRightIcon, InfoIcon, MailIcon, ShieldCheckIcon } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";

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
  const [validatedPreviewNotice, setValidatedPreviewNotice] = useState(false);

  const handleFieldChange = (field: keyof ContactFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (validatedPreviewNotice) {
      setValidatedPreviewNotice(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validateContactForm(values);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setValidatedPreviewNotice(false);
      return;
    }

    setErrors({});
    // No backend contact endpoint exists yet; inform the user honestly without
    // pretending the message has been delivered.
    setValidatedPreviewNotice(true);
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
              partnerships, or platform feedback. Our contact workflow is
              structured and ready to connect with the backend messaging
              service.
            </p>

            <div className="mt-8 space-y-4">
              <div className="card flex items-start gap-3.5 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-card-hover)]">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blush text-crimson">
                  <MailIcon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-ink">
                    General Inquiries
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    Official support email address will be published once the
                    contact service is connected.
                  </p>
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

          {/* ── Validated contact form ── */}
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

              {validatedPreviewNotice ? (
                <div
                  role="status"
                  className="animate-fade-up mt-5 flex items-start gap-3 rounded-xl border border-mist bg-ivory px-4 py-3.5 text-sm"
                >
                  <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-crimson" />
                  <div>
                    <p className="font-semibold text-burgundy">
                      Form validated — backend contact API not yet connected
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted">
                      Your message details passed client-side validation, but no
                      message was transmitted because a contact submission
                      endpoint is not yet configured on the server.
                    </p>
                  </div>
                </div>
              ) : null}

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-muted">
                  Frontend validation active. Ready for API endpoint
                  integration.
                </p>

                <button type="submit" className="btn btn-primary group">
                  <span>Send Message</span>
                  <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </button>
              </div>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
