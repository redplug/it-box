const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const validLengths = new Set([0, 2, 4, 5, 7]);

export function encodeBase32(text: string): string {
  let pending = 0;
  let bits = 0;
  let encoded = '';

  for (const byte of new TextEncoder().encode(text)) {
    pending = (pending << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      bits -= 5;
      encoded += alphabet[(pending >>> bits) & 31];
    }
  }

  if (bits > 0) {
    encoded += alphabet[(pending << (5 - bits)) & 31];
  }

  return encoded.padEnd(Math.ceil(encoded.length / 8) * 8, '=');
}

export function decodeBase32(input: string): string {
  const compact = input.replace(/[ \t\r\n]/g, '');
  if (!/^[A-Za-z2-7]*=*$/.test(compact)) {
    throw new Error('tools.local.errors.invalidInput');
  }

  const [encoded, padding] = compact.toUpperCase().split(/(=+)$/);
  const remainder = encoded.length % 8;
  const expectedPadding = (8 - remainder) % 8;

  if (!validLengths.has(remainder) || (padding && padding.length !== expectedPadding)) {
    throw new Error('tools.local.errors.invalidInput');
  }

  const bytes = new Uint8Array(Math.floor(encoded.length * 5 / 8));
  let pending = 0;
  let bits = 0;
  let index = 0;
  for (const char of encoded) {
    pending = (pending << 5) | alphabet.indexOf(char);
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      bytes[index++] = (pending >>> bits) & 255;
    }
  }

  if ((pending & ((1 << bits) - 1)) !== 0) {
    throw new Error('tools.local.errors.invalidInput');
  }

  return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
}
