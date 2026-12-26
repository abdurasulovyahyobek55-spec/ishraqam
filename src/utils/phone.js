/**
 * Formats an Uzbek phone number into `+998 XX XXX XX XX`.
 */
export function formatUzPhone(raw) {
  if (!raw) return '';
  let digits = String(raw).replace(/\D/g, '');

  if (digits.startsWith('998')) {
    digits = digits.slice(3);
  } else if (digits.startsWith('8') && digits.length >= 10) {
    digits = digits.slice(1);
  }

  digits = digits.slice(0, 9);

  const p1 = digits.slice(0, 2);
  const p2 = digits.slice(2, 5);
  const p3 = digits.slice(5, 7);
  const p4 = digits.slice(7, 9);

  let formatted = '+998';
  if (p1) formatted += ` ${p1}`;
  if (p2) formatted += ` ${p2}`;
  if (p3) formatted += ` ${p3}`;
  if (p4) formatted += ` ${p4}`;
  return formatted;
}

/**
 * Extracts clean E.164 phone number (`+998XXXXXXXXX`).
 */
export function toE164(raw) {
  let digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (!digits.startsWith('998')) {
    digits = `998${digits}`;
  }
  return `+${digits.slice(0, 12)}`;
}

export function isValidUzPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  return digits.length === 12 && digits.startsWith('998');
}

/**
 * Builds cross-platform `sms:` URI for single or bulk recipients.
 */
export function buildSmsUri(phones, body = '') {
  const cleanNumbers = phones.map(toE164).filter(Boolean);
  if (cleanNumbers.length === 0) return '#';
  const recipients = cleanNumbers.join(',');
  const encodedBody = body ? `?body=${encodeURIComponent(body)}` : '';
  return `sms:${recipients}${encodedBody}`;
}

/**
 * Calculates character count, SMS segment count, and encoding (GSM-7 vs Unicode).
 */
export function getSmsMetrics(text) {
  const chars = text.length;
  if (chars === 0) {
    return { chars: 0, parts: 0, encoding: 'GSM-7' };
  }
  // Standard GSM-7 basic character check (ASCII printable + basic newlines)
  const isGsm7 = /^[\x20-\x7E\r\n]*$/.test(text);
  if (isGsm7) {
    const parts = chars <= 160 ? 1 : Math.ceil(chars / 153);
    return { chars, parts, encoding: 'GSM-7' };
  }
  const parts = chars <= 70 ? 1 : Math.ceil(chars / 67);
  return { chars, parts, encoding: 'Unicode' };
}
