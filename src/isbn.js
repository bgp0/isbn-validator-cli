'use strict';
/** ISBN-10 / ISBN-13 validation, check digits and conversion. Zero dependencies. */

function normalize(input) {
  return String(input).replace(/[\s-]/g, '').toUpperCase();
}

/** Check digit for the first 9 digits of an ISBN-10 ('0'-'9' or 'X'). */
function isbn10CheckDigit(nineDigits) {
  const d = normalize(nineDigits);
  if (!/^\d{9}$/.test(d)) throw new Error('ISBN-10 prefix must be exactly 9 digits');
  let sum = 0;
  for (let i = 0; i < 9; i++) sum += (10 - i) * Number(d[i]);
  const check = (11 - (sum % 11)) % 11;
  return check === 10 ? 'X' : String(check);
}

/** Check digit for the first 12 digits of an ISBN-13. */
function isbn13CheckDigit(twelveDigits) {
  const d = normalize(twelveDigits);
  if (!/^\d{12}$/.test(d)) throw new Error('ISBN-13 prefix must be exactly 12 digits');
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += Number(d[i]) * (i % 2 === 0 ? 1 : 3);
  return String((10 - (sum % 10)) % 10);
}

function isValidIsbn10(input) {
  const d = normalize(input);
  return /^\d{9}[\dX]$/.test(d) && isbn10CheckDigit(d.slice(0, 9)) === d[9];
}

function isValidIsbn13(input) {
  const d = normalize(input);
  return /^\d{13}$/.test(d) && isbn13CheckDigit(d.slice(0, 12)) === d[12];
}

/** Convert a valid ISBN-10 to ISBN-13 using the 978 prefix. */
function isbn10ToIsbn13(input) {
  const d = normalize(input);
  if (!isValidIsbn10(d)) throw new Error(`not a valid ISBN-10: ${input}`);
  const prefix = '978' + d.slice(0, 9);
  return prefix + isbn13CheckDigit(prefix);
}

/**
 * Inspect any value: 9/12-digit prefixes get a computed check digit,
 * 10/13-character values are validated. Returns a plain report object.
 */
function inspect(input) {
  const d = normalize(input);
  if (/^\d{9}$/.test(d)) {
    const check = isbn10CheckDigit(d);
    return { input, normalized: d, type: 'ISBN-10 prefix', valid: null, checkDigit: check, completed: d + check };
  }
  if (/^\d{12}$/.test(d)) {
    const check = isbn13CheckDigit(d);
    return { input, normalized: d, type: 'ISBN-13 prefix', valid: null, checkDigit: check, completed: d + check };
  }
  if (/^\d{9}[\dX]$/.test(d)) {
    const valid = isValidIsbn10(d);
    const report = { input, normalized: d, type: 'ISBN-10', valid, expectedCheckDigit: isbn10CheckDigit(d.slice(0, 9)) };
    if (valid) report.isbn13 = isbn10ToIsbn13(d);
    return report;
  }
  if (/^\d{13}$/.test(d)) {
    return { input, normalized: d, type: 'ISBN-13', valid: isValidIsbn13(d), expectedCheckDigit: isbn13CheckDigit(d.slice(0, 12)) };
  }
  return { input, normalized: d, type: 'unknown', valid: false, error: 'expected 9, 10, 12 or 13 digits (X allowed as ISBN-10 check digit)' };
}

module.exports = { normalize, isbn10CheckDigit, isbn13CheckDigit, isValidIsbn10, isValidIsbn13, isbn10ToIsbn13, inspect };
