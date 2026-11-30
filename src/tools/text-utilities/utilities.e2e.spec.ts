import { expect, test } from '@playwright/test';

const vectors = [
  ['duplicate-line-finder', 'a\nb\na', JSON.stringify([{ line: 'a', count: 2 }], null, 2)],
  ['character-frequency-counter', '😀A😀', JSON.stringify([{ character: '😀', count: 2 }, { character: 'A', count: 1 }], null, 2)],
  ['json-leaf-paths', '{"a/b":[true,{}]}', JSON.stringify(['/a~1b/0', '/a~1b/1'], null, 2)],
  ['csv-transposer', 'a,b\nc,"d,e"', 'a,c\nb,"d,e"'],
  ['markdown-outline-extractor', 'Top\n===\n\n## **Setup**', '# Top\n## Setup'],
  ['text-to-base32', 'foobar', 'MZXW6YTBOI======'],
  ['base32-to-text', 'mzxw 6', 'foo'],
  ['json-structure-summary', '{"a":[1,null]}', JSON.stringify({
    objects: 1, arrays: 1, keys: 1, strings: 0, numbers: 1, booleans: 0, nulls: 1, maxDepth: 2,
  }, null, 2)],
  ['line-numberer', 'a\nb', '1. a\n2. b'],
  ['trailing-whitespace-remover', '  a \nb ', '  a\nb'],
  ['grapheme-reverser', 'A👨‍👩‍👧é', 'é👨‍👩‍👧A'],
  ['json-key-sorter', '{"z":{"d":2,"c":3},"a":0}', '{\n  "a": 0,\n  "z": {\n    "c": 3,\n    "d": 2\n  }\n}'],
  ['json-array-reverser', '[1, "two"]', '[\n  "two",\n  1\n]'],
  ['morse-encoder', 'A 2', '.- / ..---'],
  ['hex-to-text', 'ed 95 9c', '한'],
  ['text-to-hex', '한', 'ed 95 9c'],
  ['rot13-converter', 'Abc-한', 'Nop-한'],
  ['blank-line-remover', 'a\n \n\nb', 'a\nb'],
];

for (const [slug, input, expected] of vectors) {
  test(`/${slug} transforms a custom value`, async ({ page }) => {
    await page.goto(`/${slug}`);
    await page.getByTestId('input').fill(input);
    await expect.poll(() => page.getByTestId('area-content').textContent()).toBe(expected);
    await page.getByTestId('reset').click();
    await expect(page.getByTestId('area-content')).toBeEmpty();
  });
}

test('invalid hex clears the result and corrected bytes restore it', async ({ page }) => {
  await page.goto('/hex-to-text');
  const input = page.getByTestId('input');
  await input.fill('41');
  await expect(page.getByTestId('area-content')).toHaveText('A');
  for (const invalid of ['4g', 'ff']) {
    await input.fill(invalid);
    await expect(page.getByTestId('tool-error')).toBeVisible();
    await expect(page.getByTestId('area-content')).toBeEmpty();
  }
  await input.fill('42');
  await expect(page.getByTestId('tool-error')).toHaveCount(0);
  await expect(page.getByTestId('area-content')).toHaveText('B');
});
