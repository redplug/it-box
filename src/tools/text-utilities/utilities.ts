import { checkTextSize, parseJson } from '../_shared/local-tool';
import { characterFrequency, duplicateLines, jsonLeafPaths, markdownOutline, transposeCsv } from './analysis-tools';
import { decodeBase32, encodeBase32 } from './base32';
import { summarizeJson } from './json-structure';

function reverseText(text: string): string {
  if (typeof Intl.Segmenter === 'undefined') {
    throw new TypeError('tools.local.errors.unsupported');
  }
  const segments = new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text);
  return Array.from(segments, item => item.segment).reverse().join('');
}
const lines = (text: string) => text.split(/\r\n|\n|\r/);

function sortKeys(text: string): string {
  return JSON.stringify(parseJson(text), (_, value: unknown) => {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      return value;
    }
    const record = value as Record<string, unknown>;
    return Object.fromEntries(Object.keys(record).sort().map(key => [key, record[key]]));
  }, 2);
}

const morse = [
  '.-', '-...', '-.-.', '-..', '.', '..-.', '--.', '....', '..', '.---', '-.-', '.-..', '--',
  '-.', '---', '.--.', '--.-', '.-.', '...', '-', '..-', '...-', '.--', '-..-', '-.--', '--..',
  '-----', '.----', '..---', '...--', '....-', '.....', '-....', '--...', '---..', '----.',
];
const morseByChar = new Map(Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', (char, index) => [char, morse[index]]));
function encodeMorse(text: string): string {
  return Array.from(text.toUpperCase(), (char) => {
    if (/\s/u.test(char)) {
      return '/';
    }
    const code = morseByChar.get(char);
    if (!code) {
      throw new Error('tools.local.errors.invalidInput');
    }
    return code;
  }).join(' ');
}

function decodeHex(text: string): string {
  const hex = text.replace(/\s/g, '');
  if (!/^(?:[\da-f]{2})*$/i.test(hex)) {
    throw new Error('tools.local.errors.invalidInput');
  }
  const bytes = Uint8Array.from(hex.match(/../g) ?? [], pair => Number.parseInt(pair, 16));
  return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
}

export const textUtilities = {
  'duplicate-line-finder': { sample: 'alpha\nbeta\nalpha', run: duplicateLines },
  'character-frequency-counter': { sample: 'A😀A', run: characterFrequency },
  'json-leaf-paths': { sample: '{"items":[1,{"a/b":true}]}', run: jsonLeafPaths },
  'csv-transposer': { sample: 'name,age\nAda,36', run: transposeCsv },
  'markdown-outline-extractor': { sample: '# Project\n\n## Getting started', run: markdownOutline },
  'text-to-base32': { sample: 'foobar', run: encodeBase32 },
  'base32-to-text': { sample: 'MZXW6YTBOI======', run: decodeBase32 },
  'json-structure-summary': { sample: '{"posts":[{"id":1}]}', run: summarizeJson },
  'line-numberer': { sample: 'Alpha\nBeta', run: (text: string) => lines(text).map((line, index) => `${index + 1}. ${line}`).join('\n') },
  'trailing-whitespace-remover': {
    sample: '  Alpha  \n Beta\t',
    run: (text: string) => text.replace(/[^\r\n]+/g, (line) => {
      let end = line.length;
      while (line[end - 1] === ' ' || line[end - 1] === '\t') {
        end--;
      }
      return line.slice(0, end);
    }),
  },
  'grapheme-reverser': { sample: 'A👩‍💻B', run: reverseText },
  'json-key-sorter': { sample: '{"z":1,"a":2}', run: sortKeys },
  'json-array-reverser': {
    sample: '[1,2,3]',
    run: (text: string) => {
      const value = parseJson(text);
      if (!Array.isArray(value)) {
        throw new TypeError('tools.local.errors.invalidInput');
      }
      return JSON.stringify(value.reverse(), null, 2);
    },
  },
  'morse-encoder': { sample: 'SOS', run: encodeMorse },
  'hex-to-text': { sample: '48656c6c6f', run: decodeHex },
  'text-to-hex': { sample: 'Hi!', run: (text: string) => Array.from(new TextEncoder().encode(text), byte => byte.toString(16).padStart(2, '0')).join(' ') },
  'rot13-converter': {
    sample: 'Hello',
    run: (text: string) => text.replace(/[a-z]/gi, (char) => {
      const base = char >= 'a' ? 97 : 65;
      return String.fromCharCode(base + (char.charCodeAt(0) - base + 13) % 26);
    }),
  },
  'blank-line-remover': { sample: 'Alpha\n \nBeta', run: (text: string) => lines(text).filter(line => line.trim()).join('\n') },
};

export function runTextUtility(slug: keyof typeof textUtilities, text: string): string {
  checkTextSize(text);
  return text === '' ? '' : textUtilities[slug].run(text);
}
