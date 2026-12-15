export type CheckoutFormValues = {
  fullName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  postalCode: string;
  note: string;
  website?: string; // honeypot
};

export type CheckoutFieldErrors = Partial<Record<keyof CheckoutFormValues, string>>;

export function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim().slice(0, maxLength);
}

export function sanitizeCheckoutInput(raw: Partial<CheckoutFormValues>): CheckoutFormValues {
  return {
    fullName: sanitizeText(raw.fullName, 120),
    phone: sanitizeText(raw.phone, 40),
    email: sanitizeText(raw.email, 160).toLowerCase(),
    address: sanitizeText(raw.address, 240),
    city: sanitizeText(raw.city, 100),
    postalCode: sanitizeText(raw.postalCode, 24),
    note: sanitizeText(raw.note, 500),
    website: sanitizeText(raw.website, 100),
  };
}

export function validateCheckoutInput(values: CheckoutFormValues): CheckoutFieldErrors {
  const errors: CheckoutFieldErrors = {};

  if (values.fullName.length < 2) {
    errors.fullName = "Please enter your full name (at least 2 characters).";
  }

  const digitsOnly = values.phone.replace(/\D/g, "");
  if (digitsOnly.length < 6 || !/^[+\d\s().-]+$/.test(values.phone)) {
    errors.phone = "Please enter a valid phone number.";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (values.address.length < 4) {
    errors.address = "Please enter your street address.";
  }

  if (values.city.length < 2) {
    errors.city = "Please enter your city.";
  }

  if (values.postalCode.length < 3 || !/^[A-Za-z0-9\s-]{3,16}$/.test(values.postalCode)) {
    errors.postalCode = "Please enter a valid postal code.";
  }

  return errors;
}
