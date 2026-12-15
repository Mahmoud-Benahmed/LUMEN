"use client";

import { useState } from "react";
import {
  CONTACT_FAQS,
  CONTACT_SUBJECTS,
  sanitizeContactInput,
  validateContactInput,
  type ContactFieldErrors,
  type ContactFormValues,
} from "@/lib/contact";

const initialValues: ContactFormValues = {
  fullName: "",
  email: "",
  subject: "",
  orderNumber: "",
  message: "",
  website: "",
};

export function ContactForm() {
  const [values, setValues] = useState<ContactFormValues>(initialValues);
  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const updateField = <K extends keyof ContactFormValues>(field: K, value: ContactFormValues[K]) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (serverError) setServerError(null);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting || submitted) return;

    setServerError(null);
    const sanitized = sanitizeContactInput(values);
    const errors = validateContactInput(sanitized);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sanitized),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        if (data?.fieldErrors) setFieldErrors(data.fieldErrors as ContactFieldErrors);
        setServerError(data?.error || "Unable to send your message right now.");
        return;
      }

      if (data?.sent === true) {
        setSubmitted(true);
        setValues(initialValues);
      } else {
        setServerError("Unexpected server response. Please try again.");
      }
    } catch {
      setServerError("Network error while sending your message. Please check your connection.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div role="status" className="rounded-[1.5rem] border border-white/20 bg-graphite/60 p-8">
        <p className="eyebrow">MESSAGE RECEIVED</p>
        <h3 className="mt-3 font-display text-3xl font-bold uppercase tracking-tight">Thank you.</h3>
        <p className="mt-3 max-w-md text-sm leading-6 text-mist">
          Your message has been delivered to our team. We will reply to your email address as soon as possible.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="mt-6 rounded-full border border-white/25 px-5 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-white transition hover:border-white hover:bg-white hover:text-black"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {serverError && (
        <div role="alert" className="rounded-2xl border border-red-400/50 bg-red-950/30 p-4 text-sm text-red-200">
          {serverError}
        </div>
      )}

      {/* Honeypot */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={(e) => updateField("website", e.target.value)}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-fullName" className="block text-xs font-semibold uppercase tracking-[0.12em] text-white/80">
            Full Name *
          </label>
          <input
            id="contact-fullName"
            name="fullName"
            type="text"
            required
            autoComplete="name"
            value={values.fullName}
            onChange={(e) => updateField("fullName", e.target.value)}
            aria-invalid={Boolean(fieldErrors.fullName)}
            className="mt-2 min-h-11 w-full rounded-xl border border-white/20 bg-ink px-4 text-sm text-white placeholder:text-mist focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          />
          {fieldErrors.fullName && <p className="mt-1.5 text-xs text-red-300">{fieldErrors.fullName}</p>}
        </div>

        <div>
          <label htmlFor="contact-email" className="block text-xs font-semibold uppercase tracking-[0.12em] text-white/80">
            Email Address *
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={values.email}
            onChange={(e) => updateField("email", e.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
            className="mt-2 min-h-11 w-full rounded-xl border border-white/20 bg-ink px-4 text-sm text-white placeholder:text-mist focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          />
          {fieldErrors.email && <p className="mt-1.5 text-xs text-red-300">{fieldErrors.email}</p>}
        </div>

        <div>
          <label htmlFor="contact-subject" className="block text-xs font-semibold uppercase tracking-[0.12em] text-white/80">
            Subject *
          </label>
          <select
            id="contact-subject"
            name="subject"
            required
            value={values.subject}
            onChange={(e) => updateField("subject", e.target.value as ContactFormValues["subject"])}
            aria-invalid={Boolean(fieldErrors.subject)}
            className="mt-2 min-h-11 w-full rounded-xl border border-white/20 bg-ink px-4 text-sm text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          >
            <option value="">Select a subject</option>
            {CONTACT_SUBJECTS.map((subject) => (
              <option key={subject} value={subject}>
                {subject}
              </option>
            ))}
          </select>
          {fieldErrors.subject && <p className="mt-1.5 text-xs text-red-300">{fieldErrors.subject}</p>}
        </div>

        <div>
          <label htmlFor="contact-orderNumber" className="block text-xs font-semibold uppercase tracking-[0.12em] text-white/80">
            Order Number (optional)
          </label>
          <input
            id="contact-orderNumber"
            name="orderNumber"
            type="text"
            placeholder="e.g. LMN-A1B2C3"
            value={values.orderNumber}
            onChange={(e) => updateField("orderNumber", e.target.value)}
            className="mt-2 min-h-11 w-full rounded-xl border border-white/20 bg-ink px-4 text-sm text-white placeholder:text-mist focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="contact-message" className="block text-xs font-semibold uppercase tracking-[0.12em] text-white/80">
            Message *
          </label>
          <textarea
            id="contact-message"
            name="message"
            rows={5}
            required
            maxLength={2000}
            value={values.message}
            onChange={(e) => updateField("message", e.target.value)}
            aria-invalid={Boolean(fieldErrors.message)}
            className="mt-2 w-full rounded-xl border border-white/20 bg-ink p-4 text-sm text-white placeholder:text-mist focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          />
          {fieldErrors.message && <p className="mt-1.5 text-xs text-red-300">{fieldErrors.message}</p>}
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-full bg-white px-8 text-xs font-bold uppercase tracking-[0.14em] text-black transition hover:bg-white/85 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
      >
        {submitting ? "Sending..." : "SEND MESSAGE →"}
      </button>
    </form>
  );
}

export function ContactFaqAccordion() {
  const [openId, setOpenId] = useState<string | null>(CONTACT_FAQS[0].id);

  return (
    <div className="divide-y divide-white/15 border-y border-white/15">
      {CONTACT_FAQS.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id}>
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={`faq-panel-${item.id}`}
              id={`faq-trigger-${item.id}`}
              onClick={() => setOpenId(isOpen ? null : item.id)}
              className="flex w-full items-center justify-between gap-4 py-5 text-left transition hover:text-white/80"
            >
              <span className="text-sm font-semibold md:text-base">{item.question}</span>
              <span
                aria-hidden="true"
                className="grid size-7 shrink-0 place-items-center rounded-full border border-white/20 text-xs font-semibold"
              >
                {isOpen ? "−" : "+"}
              </span>
            </button>
            <div
              id={`faq-panel-${item.id}`}
              role="region"
              aria-labelledby={`faq-trigger-${item.id}`}
              className={`grid transition-[grid-template-rows,opacity] duration-300 ${
                isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <p className="pb-5 pr-10 text-sm leading-7 text-mist">{item.answer}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
