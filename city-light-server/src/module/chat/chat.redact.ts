/**
 * Removes a visitor's contact details before text is stored or sent to the AI
 * provider. Prices and sizes must survive, so only phone-shaped runs are cut.
 */
const EMAIL = /[^\s@<>()]+@[^\s@<>()]+\.[^\s@<>().,;:!?।]+/g;
/** "name at gmail dot com": only well-known providers, so "at" stays a word. */
const SPELLED_EMAIL =
  /[\w.+-]+\s*(?:\(at\)|\[at\]|\sat\s)\s*(?:gmail|yahoo|hotmail|outlook|live|icloud|protonmail)\s*(?:\.|\(dot\)|\[dot\]|\sdot\s)\s*com\b/gi;
/** Profile and chat links identify a person as much as a number does. */
const PROFILE_LINK =
  /(?:https?:\/\/)?(?:www\.)?\b(?:wa\.me|m\.me|t\.me|fb\.com|facebook\.com|instagram\.com|linkedin\.com\/in)\/[^\s,]+/gi;
const HANDLE = /(?<![\p{L}\p{N}_])@[A-Za-z0-9_.]{3,}/gu;
/** Invisible characters that would split a number without changing how it looks. */
const INVISIBLE = /[\u200B\u2060\uFEFF]/g;

const DIGIT = "[0-9০-৯]";
const GAP = "[\\s().\\-–—_]{0,3}";
const START = `(?<!${DIGIT})`;
const END = `(?!${DIGIT})`;

const PHONES = [
  // Bangladeshi mobile, with or without the country code.
  new RegExp(`(?:\\+?(?:88|৮৮)${GAP})?(?:01|০১)${GAP}[3-9৩-৯](?:${GAP}${DIGIT}){8}`, "g"),
  // Any other international number.
  new RegExp(`\\+${DIGIT}(?:${GAP}${DIGIT}){6,14}`, "g"),
  // Landline with its area code. Prices do not start with 0, and dates do not
  // have this many digits together.
  new RegExp(
    `${START}[0০][1-9১-৯]${DIGIT}{0,3}[\\s-]?(?:${DIGIT}{5,8}|${DIGIT}{3}[\\s-]${DIGIT}{3,4})${END}`,
    "g",
  ),
  // A mobile typed without its leading 0, as 1712-345678.
  new RegExp(`${START}[1১][3-9৩-৯]${DIGIT}{2}-${DIGIT}{6}${END}`, "g"),
  // A long unbroken run is an account or phone number, not a price.
  new RegExp(`${DIGIT}{11,}`, "g"),
];

export const redactContacts = (text: string): string => {
  const withoutAddresses = text
    .replace(INVISIBLE, "")
    .replace(PROFILE_LINK, "[link removed]")
    .replace(EMAIL, "[email removed]")
    .replace(SPELLED_EMAIL, "[email removed]")
    .replace(HANDLE, "[handle removed]");

  return PHONES.reduce(
    (value, pattern) => value.replace(pattern, "[phone removed]"),
    withoutAddresses,
  );
};
