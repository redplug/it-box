import { expect, it } from 'vitest';
import { summarizeJson } from './json-structure';

it('counts roots, nested values, keys and maximum depth', () => {
  expect(JSON.parse(summarizeJson('{"a":[{"z":1},true,null,"x"],"b":{}}'))).toEqual({
    objects: 3, arrays: 1, keys: 3, strings: 1, numbers: 1, booleans: 1, nulls: 1, maxDepth: 3,
  });
  expect(JSON.parse(summarizeJson('null'))).toMatchObject({ maxDepth: 0, nulls: 1 });
  expect(JSON.parse(summarizeJson('{"a":1,"a":2}'))).toMatchObject({ keys: 1, numbers: 1 });
  expect(() => summarizeJson('[1,]')).toThrow('tools.local.errors.invalidJson');
});
