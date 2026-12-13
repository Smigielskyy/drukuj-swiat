/**
 * Contact form validation – the client-side copy of the rules.
 *
 * The server (public/api/kontakt-lib.php) applies the same rules again and is
 * the authority: client checks only give faster, friendlier feedback.
 * tests/contact-validation.test.ts checks that the limits below match the PHP
 * constants, so the two cannot drift apart.
 *
 * Pure functions, no Astro or DOM imports: used by the form script and by
 * unit tests in plain Node.
 */

export const CONTACT_FIELDS = ['name', 'email', 'message'] as const;
export type ContactField = (typeof CONTACT_FIELDS)[number];
export type ContactValues = Record<ContactField, string>;

/** Error codes, shared with the PHP endpoint's JSON responses. */
export type ContactErrorCode = 'required' | 'too_short' | 'too_long' | 'invalid';
export type ContactErrors = Partial<Record<ContactField, ContactErrorCode>>;

export const CONTACT_LIMITS = {
  nameMax: 100,
  emailMax: 254,
  messageMin: 10,
  messageMax: 5000,
} as const;

/** Polish messages for each field and error code. */
export const CONTACT_MESSAGES: Record<ContactField, Partial<Record<ContactErrorCode, string>>> = {
  name: {
    required: 'Podaj swoje imię.',
    too_long: `Imię może mieć najwyżej ${CONTACT_LIMITS.nameMax} znaków.`,
    invalid: 'Imię zawiera niedozwolone znaki.',
  },
  email: {
    required: 'Podaj adres e-mail.',
    too_long: `Adres e-mail może mieć najwyżej ${CONTACT_LIMITS.emailMax} znaki.`,
    invalid: 'Podaj poprawny adres e-mail, np. jan@przyklad.pl.',
  },
  message: {
    required: 'Napisz wiadomość.',
    too_short: 'Wiadomość jest za krótka – napisz kilka słów więcej.',
    too_long: `Wiadomość może mieć najwyżej ${CONTACT_LIMITS.messageMax} znaków.`,
    invalid: 'Wiadomość zawiera niedozwolone znaki.',
  },
};

/** Character count as a person sees it (code points), like PHP's mb_strlen. */
export function charCount(text: string): number {
  return [...text].length;
}

/** Trims and collapses whitespace (names are single-line). */
export function normalizeName(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

/** Normalises line endings and trims (messages keep their line breaks). */
export function normalizeMessage(value: string): string {
  return value.replace(/\r\n?/g, '\n').trim();
}

/**
 * ASCII addresses only, like PHP's FILTER_VALIDATE_EMAIL: a local part of
 * permitted characters without leading, trailing or double dots, and a
 * domain with at least one dot.
 */
const EMAIL_PATTERN =
  /^(?!\.)(?!.*\.\.)[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+(?<!\.)@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;

/** Control characters other than tab and line feed. */
const CONTROL_CHARS = /[\u0000-\u0008\u000B-\u001F\u007F]/;

export function validateField(field: ContactField, raw: string): ContactErrorCode | null {
  switch (field) {
    case 'name': {
      const value = normalizeName(raw);
      if (value === '') return 'required';
      if (CONTROL_CHARS.test(raw)) return 'invalid';
      if (charCount(value) > CONTACT_LIMITS.nameMax) return 'too_long';
      return null;
    }
    case 'email': {
      const value = raw.trim();
      if (value === '') return 'required';
      if (value.length > CONTACT_LIMITS.emailMax) return 'too_long';
      if (!EMAIL_PATTERN.test(value)) return 'invalid';
      return null;
    }
    case 'message': {
      const value = normalizeMessage(raw);
      if (value === '') return 'required';
      if (CONTROL_CHARS.test(value)) return 'invalid';
      const length = charCount(value);
      if (length < CONTACT_LIMITS.messageMin) return 'too_short';
      if (length > CONTACT_LIMITS.messageMax) return 'too_long';
      return null;
    }
  }
}

export function validateContact(values: ContactValues): ContactErrors {
  const errors: ContactErrors = {};
  for (const field of CONTACT_FIELDS) {
    const code = validateField(field, values[field]);
    if (code) errors[field] = code;
  }
  return errors;
}

export function errorMessage(field: ContactField, code: ContactErrorCode): string {
  return CONTACT_MESSAGES[field][code] ?? CONTACT_MESSAGES[field].invalid ?? 'Sprawdź to pole.';
}
