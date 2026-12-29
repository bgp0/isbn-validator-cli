'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { normalize, isbn10CheckDigit, isbn13CheckDigit, isValidIsbn10, isValidIsbn13, isbn10ToIsbn13, inspect } = require('../src/isbn');

test('normalize strips hyphens/spaces and uppercases X', () => {
  assert.equal(normalize('0-8044-2957-x'), '080442957X');
  assert.equal(normalize('978 3 16 148410 0'), '9783161484100');
});

test('valid ISBN-13 (hyphenated and plain)', () => {
  assert.equal(isValidIsbn13('978-3-16-148410-0'), true);
  assert.equal(isValidIsbn13('9783161484100'), true);
});

test('invalid ISBN-13 check digit is rejected', () => {
  assert.equal(isValidIsbn13('978-3-16-148410-1'), false);
});

test('valid ISBN-10 including X check digit', () => {
  assert.equal(isValidIsbn10('0-306-40615-2'), true);
  assert.equal(isValidIsbn10('0-8044-2957-X'), true);
  assert.equal(isValidIsbn10('080442957x'), true);
});

test('invalid ISBN-10 is rejected', () => {
  assert.equal(isValidIsbn10('0-306-40615-3'), false);
  assert.equal(isValidIsbn10('12345'), false);
});

test('check digits for 9- and 12-digit prefixes', () => {
  assert.equal(isbn10CheckDigit('030640615'), '2');
  assert.equal(isbn10CheckDigit('080442957'), 'X');
  assert.equal(isbn13CheckDigit('978316148410'), '0');
});

test('check-digit helpers reject wrong lengths', () => {
  assert.throws(() => isbn10CheckDigit('123'), /9 digits/);
  assert.throws(() => isbn13CheckDigit('97831614841'), /12 digits/);
});

test('ISBN-10 converts to ISBN-13 with 978 prefix', () => {
  assert.equal(isbn10ToIsbn13('0-306-40615-2'), '9780306406157');
  assert.equal(isValidIsbn13(isbn10ToIsbn13('0-8044-2957-X')), true);
});

test('converting an invalid ISBN-10 throws', () => {
  assert.throws(() => isbn10ToIsbn13('0-306-40615-3'), /not a valid ISBN-10/);
});

test('inspect reports type, validity and conversion', () => {
  const ok = inspect('0-306-40615-2');
  assert.deepEqual([ok.type, ok.valid, ok.isbn13], ['ISBN-10', true, '9780306406157']);
  const prefix = inspect('978316148410');
  assert.deepEqual([prefix.type, prefix.checkDigit, prefix.completed], ['ISBN-13 prefix', '0', '9783161484100']);
  const bad = inspect('hello');
  assert.equal(bad.valid, false);
});
