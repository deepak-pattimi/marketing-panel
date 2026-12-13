export const VALID_MOBILE_REGEX = /^[6-9]\d{9}$/;

export const MOBILE_VALIDATION_ERROR =
  'Please enter a strictly 10-digit valid mobile number (starting with 6–9).';

/**
 * Strips non-digit characters and caps input at 10 digits for controlled phone fields.
 */
export function sanitizeMobileInput(value) {
  return String(value ?? '').replace(/[^0-9]/g, '').slice(0, 10);
}

/**
 * Returns true only when value is a strictly 10-digit valid Indian mobile number (6-9...).
 */
export function isValidMobileNumber(value) {
  return VALID_MOBILE_REGEX.test(String(value ?? '').trim());
}

/**
 * Extracts a clean 10-digit valid mobile number if already formatted (e.g. +91/91 prefix),
 * or returns '' if invalid/placeholder so the editor prompts for a valid 10-digit number.
 */
export function extractEditableMobile(raw) {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (VALID_MOBILE_REGEX.test(trimmed)) return trimmed;
  const withoutCountry = trimmed.replace(/^\+?91/, '');
  return VALID_MOBILE_REGEX.test(withoutCountry) ? withoutCountry : '';
}
