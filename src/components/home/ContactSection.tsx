"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { InfoIcon, MailIcon, ShieldCheckIcon } from "@/components/ui/Icons";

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

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="border-t border-[#F1D8DC] bg-[#FFF8F7] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Context & Guidance */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B91C35]">
              Get in Touch
            </p>
            <h2
              id="contact-heading"
              className="mt-2 text-3xl font-bold tracking-tight text-[#242124] sm:text-4xl"
            >
              Questions or Community Support
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#77717A]">
              Reach out regarding donor coordination, blood drive partnerships,
              or platform feedback. Our contact workflow is structured and ready
              to connect with the backend messaging service.
            </p>

            <div className="mt-8 space-y-4">
              <div className="flex items-start gap-3.5 rounded-2xl border border-[#F1D8DC] bg-white p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FCEAEC] text-[#B91C35]">
                  <MailIcon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-[#242124]">
                    General Inquiries
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#77717A]">
                    Official support email address will be published once the
                    contact service is connected.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-2xl border border-[#F1D8DC] bg-white p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FCEAEC] text-[#B91C35]">
                  <ShieldCheckIcon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-[#242124]">
                    Looking for Urgent Blood Support?
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#77717A]">
                    Use{" "}
                    <Link
                      href="/search"
                      className="font-semibold text-[#B91C35] hover:underline"
                    >
                      Search Donors
                    </Link>{" "}
                    or visit{" "}
                    <Link
                      href="/donation-requests"
                      className="font-semibold text-[#B91C35] hover:underline"
                    >
                      Donation Requests
                    </Link>{" "}
                    directly instead of waiting on a general contact inquiry.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Validated Contact Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-3xl border border-[#F1D8DC] bg-white p-6 shadow-lg shadow-[#8F1830]/5 sm:p-8"
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-2 block text-sm font-medium text-[#242124]"
                  >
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
                    aria-describedby={errors.name ? "contact-name-error" : undefined}
                    className={`w-full rounded-xl border px-4 py-3 text-sm text-[#242124] outline-none transition placeholder:text-[#77717A]/70 focus:ring-2 ${
                      errors.name
                        ? "border-[#B91C35] bg-[#FFF8F7] focus:border-[#B91C35] focus:ring-[#FCEAEC]"
                        : "border-[#E8D5D8] bg-white focus:border-[#B91C35] focus:ring-[#FCEAEC]"
                    }`}
                  />
                  {errors.name && (
                    <p
                      id="contact-name-error"
                      className="mt-1.5 text-xs font-medium text-[#B91C35]"
                    >
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-2 block text-sm font-medium text-[#242124]"
                  >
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
                    className={`w-full rounded-xl border px-4 py-3 text-sm text-[#242124] outline-none transition placeholder:text-[#77717A]/70 focus:ring-2 ${
                      errors.email
                        ? "border-[#B91C35] bg-[#FFF8F7] focus:border-[#B91C35] focus:ring-[#FCEAEC]"
                        : "border-[#E8D5D8] bg-white focus:border-[#B91C35] focus:ring-[#FCEAEC]"
                    }`}
                  />
                  {errors.email && (
                    <p
                      id="contact-email-error"
                      className="mt-1.5 text-xs font-medium text-[#B91C35]"
                    >
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="contact-subject"
                  className="mb-2 block text-sm font-medium text-[#242124]"
                >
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
                  className={`w-full rounded-xl border px-4 py-3 text-sm text-[#242124] outline-none transition placeholder:text-[#77717A]/70 focus:ring-2 ${
                    errors.subject
                      ? "border-[#B91C35] bg-[#FFF8F7] focus:border-[#B91C35] focus:ring-[#FCEAEC]"
                      : "border-[#E8D5D8] bg-white focus:border-[#B91C35] focus:ring-[#FCEAEC]"
                  }`}
                />
                {errors.subject && (
                  <p
                    id="contact-subject-error"
                    className="mt-1.5 text-xs font-medium text-[#B91C35]"
                  >
                    {errors.subject}
                  </p>
                )}
              </div>

              <div className="mt-5">
                <label
                  htmlFor="contact-message"
                  className="mb-2 block text-sm font-medium text-[#242124]"
                >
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
                  className={`w-full resize-y rounded-xl border px-4 py-3 text-sm text-[#242124] outline-none transition placeholder:text-[#77717A]/70 focus:ring-2 ${
                    errors.message
                      ? "border-[#B91C35] bg-[#FFF8F7] focus:border-[#B91C35] focus:ring-[#FCEAEC]"
                      : "border-[#E8D5D8] bg-white focus:border-[#B91C35] focus:ring-[#FCEAEC]"
                  }`}
                />
                {errors.message && (
                  <p
                    id="contact-message-error"
                    className="mt-1.5 text-xs font-medium text-[#B91C35]"
                  >
                    {errors.message}
                  </p>
                )}
              </div>

              {validatedPreviewNotice && (
                <div
                  role="status"
                  className="mt-5 flex items-start gap-3 rounded-xl border border-[#E7C6CC] bg-[#FFF8F7] p-4 text-sm text-[#242124]"
                >
                  <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#B91C35]" />
                  <div>
                    <p className="font-semibold text-[#8F1830]">
                      Form validated — backend contact API not yet connected
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#77717A]">
                      Your message details passed client-side validation, but no
                      message was transmitted because a contact submission
                      endpoint is not yet configured on the server.
                    </p>
                  </div>
                </div>
              )}

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-[#77717A]">
                  Frontend validation active. Ready for API endpoint integration.
                </p>

                <button
                  type="submit"
                  className="inline-flex items-center justify-center rounded-xl bg-[#B91C35] px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-[#B91C35]/20 transition-colors hover:bg-[#8F1830] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C35] focus-visible:ring-offset-2"
                >
                  Send Message
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
