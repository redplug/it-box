import { expect, it } from 'vitest';
import { decodeBase32, encodeBase32 } from './base32';

it.each([
  ['', ''],
  ['f', 'MY======'],
  ['fo', 'MZXQ===='],
  ['foo', 'MZXW6==='],
  ['foob', 'MZXW6YQ='],
  ['fooba', 'MZXW6YTB'],
  ['foobar', 'MZXW6YTBOI======'],
])('round trips RFC 4648 Base32 vector %j', (text, encoded) => {
  expect(encodeBase32(text)).toBe(encoded);
  expect(decodeBase32(encoded)).toBe(text);
});

it('decodes lowercase and unpadded Base32 and preserves Unicode bytes', () => {
  expect(decodeBase32('mzxw 6\n')).toBe('foo');
  const text = '\uFEFFこんにちは 👩‍💻';
  expect(decodeBase32(encodeBase32(text))).toBe(text);
});

it.each(['MZ======', 'MY=', 'A', 'MY=AA', 'ß', '74======'])('rejects malformed or non-UTF-8 input %j', (input) => {
  expect(() => decodeBase32(input)).toThrow();
});
