import { expect, it } from 'vitest';
import { characterFrequency, duplicateLines, jsonLeafPaths, markdownOutline, transposeCsv } from './analysis-tools';

it('counts duplicate lines exactly across LF, CRLF, and CR', () => {
  expect(JSON.parse(duplicateLines('a\r\nA\na\ra \n\n\n'))).toEqual([
    { line: 'a', count: 2 },
    { line: '', count: 3 },
  ]);
});

it('counts Unicode code points without splitting surrogate pairs', () => {
  expect(JSON.parse(characterFrequency('😀a😀\u0301'))).toEqual([
    { character: '😀', count: 2 },
    { character: 'a', count: 1 },
    { character: '\u0301', count: 1 },
  ]);
});

it('emits escaped JSON Pointers for leaves, including empty containers and the root', () => {
  expect(JSON.parse(jsonLeafPaths('{"a/b":{"~x":[null,{},{},[]]}}'))).toEqual(['/a~1b/~0x/0', '/a~1b/~0x/1', '/a~1b/~0x/2', '/a~1b/~0x/3']);
  expect(JSON.parse(jsonLeafPaths('false'))).toEqual(['']);
  expect(() => jsonLeafPaths('[1,]')).toThrow();
});

it('transposes columns and preserves quoted CSV cells', () => {
  expect(transposeCsv('name,note\r\nAda,"a,b"\r\nLee,"line\n""quoted"""')).toBe('name,Ada,Lee\nnote,"a,b","line\n""quoted"""');
  expect(transposeCsv('a,')).toBe('a\n""');
  expect(() => transposeCsv('a,b\nc')).toThrow('tools.csv-to-json.errors.rowLength');
  expect(() => transposeCsv('a,"b')).toThrow('tools.csv-to-json.errors.malformed');
});

it('extracts ATX and Setext headings while ignoring code fences', () => {
  expect(markdownOutline('Title\n=====\n\n## [API](https://example.com) **guide**\n\n```md\n# hidden\n```')).toBe('# Title\n## API guide');
});
