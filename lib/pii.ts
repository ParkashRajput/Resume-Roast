// lib/pii.ts

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
// Matches common phone formats: (123) 456-7890, 123-456-7890, +1 123 456 7890, etc.
const PHONE_REGEX = /(\+?\d{1,3}[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/g;

export function scrubPii(text: string): string {
  return text.replace(EMAIL_REGEX, "[email removed]").replace(PHONE_REGEX, "[phone removed]");
}