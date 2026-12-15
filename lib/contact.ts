import { sanitizeText } from "@/lib/checkout-validation";

export const CONTACT_SUBJECTS = [
  "Order Inquiry",
  "Shipping & Delivery",
  "Returns & Exchanges",
  "Product Information",
  "Business Collaboration",
  "Other",
] as const;

export type ContactSubject = (typeof CONTACT_SUBJECTS)[number];

export type ContactFormValues = {
  fullName: string;
  email: string;
  subject: ContactSubject | "";
  orderNumber: string;
  message: string;
  website?: string; // honeypot
};

export type ContactFieldErrors = Partial<Record<keyof ContactFormValues, string>>;

export const CONTACT_CHANNELS = [
  {
    id: "support",
    title: "CUSTOMER SUPPORT",
    description: "For questions about orders, products and deliveries.",
    contact: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "support@lumen.example (placeholder)",
  },
  {
    id: "general",
    title: "GENERAL INQUIRIES",
    description: "For collaborations, suggestions and other questions.",
    contact: process.env.NEXT_PUBLIC_GENERAL_EMAIL || "hello@lumen.example (placeholder)",
  },
  {
    id: "business",
    title: "BUSINESS & PARTNERSHIPS",
    description: "For brands, creators and potential business partners.",
    contact: process.env.NEXT_PUBLIC_PARTNERSHIPS_EMAIL || "partnerships@lumen.example (placeholder)",
  },
] as const;

export const SUPPORT_HOURS = [
  { label: "Monday – Friday", value: process.env.NEXT_PUBLIC_SUPPORT_HOURS_WEEKDAY || "Hours to be confirmed (placeholder)" },
  { label: "Saturday", value: process.env.NEXT_PUBLIC_SUPPORT_HOURS_SAT || "Hours to be confirmed (placeholder)" },
  { label: "Sunday", value: "Closed" },
] as const;

export const CONTACT_FAQS = [
  {
    id: "track-order",
    question: "How can I track my order?",
    answer:
      "After placing your order, keep your order number (for example, LMN-XXXXXX) from the confirmation screen. Reach out via the form above with your order number for a status update (tracking link details configurable).",
  },
  {
    id: "delivery-time",
    question: "How long does delivery take?",
    answer:
      "Delivery timeframes depend on your city and courier schedule. Standard delivery windows can be configured here once your shipping policy is finalized.",
  },
  {
    id: "returns-exchanges",
    question: "Can I return or exchange an item?",
    answer:
      "Return and exchange eligibility details can be configured here to match your store policy. Please include your order number when contacting Customer Support.",
  },
  {
    id: "sizing",
    question: "How can I find the right size?",
    answer:
      "LUMEN pieces are cut for a modern relaxed fit across XS–XXL. If you are between sizes or need garment measurements, send us the product name and we will advise.",
  },
  {
    id: "contact-support",
    question: "How can I contact customer support?",
    answer:
      "Use the contact form on this page or email our Customer Support address listed above. Including your order number helps us respond faster.",
  },
] as const;

export function sanitizeContactInput(raw: Partial<ContactFormValues>): ContactFormValues {
  const rawSubject = sanitizeText(raw.subject, 60);
  const subject = CONTACT_SUBJECTS.includes(rawSubject as ContactSubject)
    ? (rawSubject as ContactSubject)
    : "";

  return {
    fullName: sanitizeText(raw.fullName, 120),
    email: sanitizeText(raw.email, 160).toLowerCase(),
    subject,
    orderNumber: sanitizeText(raw.orderNumber, 40).toUpperCase(),
    message: sanitizeText(raw.message, 2000),
    website: sanitizeText(raw.website, 100),
  };
}

export function validateContactInput(values: ContactFormValues): ContactFieldErrors {
  const errors: ContactFieldErrors = {};

  if (values.fullName.length < 2) {
    errors.fullName = "Please enter your full name (at least 2 characters).";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (!values.subject) {
    errors.subject = "Please select a subject.";
  }

  if (values.message.length < 10) {
    errors.message = "Please enter a message of at least 10 characters.";
  }

  return errors;
}
