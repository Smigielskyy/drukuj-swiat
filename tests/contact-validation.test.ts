import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  CONTACT_LIMITS,
  charCount,
  errorMessage,
  normalizeMessage,
  normalizeName,
  validateContact,
  validateField,
} from '../src/lib/contact-validation.ts';

const valid = { name: 'Anna Kowalska', email: 'anna@przyklad.pl', message: 'Chciałabym zapytać o mural w salonie.' };

test('a complete, valid form has no errors', () => {
  assert.deepEqual(validateContact(valid), {});
});

test('empty and whitespace-only fields are required', () => {
  assert.deepEqual(validateContact({ name: '  ', email: '', message: '\n\t ' }), {
    name: 'required',
    email: 'required',
    message: 'required',
  });
});

test('name: trimmed, collapsed, limited, no control characters', () => {
  assert.equal(normalizeName('  Anna \n  Kowalska '), 'Anna Kowalska');
  assert.equal(validateField('name', 'Ż'), null);
  assert.equal(validateField('name', 'ą'.repeat(CONTACT_LIMITS.nameMax)), null);
  assert.equal(validateField('name', 'a'.repeat(CONTACT_LIMITS.nameMax + 1)), 'too_long');
  assert.equal(validateField('name', 'Anna\r\nBcc: x@y.pl'), 'invalid');
  assert.equal(validateField('name', 'Anna\u0000'), 'invalid');
});

test('email: common valid addresses pass', () => {
  for (const email of ['jan@przyklad.pl', 'jan.kowalski+mural@firma.com.pl', 'A_B-c@sub.domena.eu', ' jan@x.pl ']) {
    assert.equal(validateField('email', email), null, email);
  }
});

test('email: invalid and header-injection attempts fail', () => {
  for (const email of [
    'jan',
    'jan@',
    '@x.pl',
    'jan@x',
    'jan@@x.pl',
    'jan kowalski@x.pl',
    '.jan@x.pl',
    'jan.@x.pl',
    'ja..n@x.pl',
    'jan@x.pl\r\nBcc: spam@y.pl',
    'jan@x.pl,inny@y.pl',
    'Jan <jan@x.pl>',
    'jan@-x.pl',
    'żaneta@x.pl',
  ]) {
    assert.equal(validateField('email', email), 'invalid', JSON.stringify(email));
  }
  assert.equal(validateField('email', `${'a'.repeat(250)}@x.pl`), 'too_long');
});

test('message: line breaks kept, length counted in characters', () => {
  assert.equal(normalizeMessage(' a\r\nb\rc '), 'a\nb\nc');
  assert.equal(validateField('message', 'Za krótko'), 'too_short');
  assert.equal(validateField('message', 'ś'.repeat(CONTACT_LIMITS.messageMin)), null);
  assert.equal(validateField('message', 'x'.repeat(CONTACT_LIMITS.messageMax)), null);
  assert.equal(validateField('message', 'x'.repeat(CONTACT_LIMITS.messageMax + 1)), 'too_long');
  assert.equal(validateField('message', 'Wiadomość\u0007 z dzwonkiem'), 'invalid');
  assert.equal(charCount('👍🏽ż'), 3);
});

test('every error code a field can return has a Polish message', () => {
  const cases = [
    ['name', 'required'],
    ['name', 'too_long'],
    ['name', 'invalid'],
    ['email', 'required'],
    ['email', 'too_long'],
    ['email', 'invalid'],
    ['message', 'required'],
    ['message', 'too_short'],
    ['message', 'too_long'],
    ['message', 'invalid'],
  ] as const;
  for (const [field, code] of cases) assert.match(errorMessage(field, code), /\p{L}.*\.$/u, `${field}/${code}`);
});

test('limits match the PHP endpoint (public/api/kontakt-lib.php)', () => {
  const php = readFileSync(new URL('../public/api/kontakt-lib.php', import.meta.url), 'utf8');
  const constant = (name: string) => Number(new RegExp(`const ${name} = (\\d+);`).exec(php)?.[1]);
  assert.equal(constant('CONTACT_NAME_MAX'), CONTACT_LIMITS.nameMax);
  assert.equal(constant('CONTACT_EMAIL_MAX'), CONTACT_LIMITS.emailMax);
  assert.equal(constant('CONTACT_MESSAGE_MIN'), CONTACT_LIMITS.messageMin);
  assert.equal(constant('CONTACT_MESSAGE_MAX'), CONTACT_LIMITS.messageMax);
});

test('shared cases (tests/fixtures/contact-validation-cases.json) – also run against PHP', () => {
  const cases = JSON.parse(readFileSync(new URL('./fixtures/contact-validation-cases.json', import.meta.url), 'utf8')) as {
    field: 'name' | 'email' | 'message';
    value: string;
    expected: string | null;
  }[];
  assert.ok(cases.length > 30);
  for (const { field, value, expected } of cases) assert.equal(validateField(field, value), expected, `${field}: ${JSON.stringify(value)}`);
});
