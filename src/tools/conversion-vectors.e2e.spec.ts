import { expect, test } from '@playwright/test';

// Each row drives a real input and checks an independently known output.
const conversions = [
  ['http-status-codes', 'input', '404', '.', '404 Not Found'],
  ['user-agent-parser', 'textarea', 'Mozilla/5.0 (X11; Linux x86_64; rv:115.0) Gecko/20100101 Firefox/115.0', '.', 'Firefox'],
  ['mac-address-lookup', 'input', '20:37:06:00:00:01', '.', 'Cisco Systems'],
  ['emoji-picker', 'input', 'grinning face', '.', '😀'],
  ['crontab-generator', 'input', '17 3 * * *', '.', '03:17'],

  ['text-to-nato-alphabet', 'input', 'ab', '.', 'Alpha Bravo'],
  ['text-statistics', 'textarea', 'abcdefg', '.', '7'],
  ['string-obfuscator', 'textarea', 'abcdefghijk', '.', 'abcd***hijk'],
  ['bip39-generator', 'input', '00000000000000000000000000000000', 'input >> nth=1', `${'abandon '.repeat(11)}about`],
  ['hmac-generator', 'textarea', 'abc', 'input >> nth=1', 'fd7adb152c05ef80dccf50a1fa4c05d5a3ec6da95575fc312ae7c5d091836351'],
  ['url-parser', 'input', 'https://example.org/demo', 'input >> nth=4', 'example.org'],
  ['safelink-decoder', 'input', 'https://na01.safelinks.protection.outlook.com/?url=https%3A%2F%2Fexample.org', 'pre', 'https://example.org'],
  ['og-meta-generator', 'input', 'QA title', 'pre', 'QA title'],
  ['business-number-validator', 'textarea', '123-81-45672', 'tbody td:nth-child(2)', '123-81-45672'],
  ['pii-masker', 'textarea', '010-1234-5678', 'pre', '010-****-5678'],
  ['eta-calculator', 'input', '6', '.', '10 minutes'],
  ['temperature-converter', 'input', '273.15', 'input >> nth=1', '0'],
  ['ipv4-subnet-calculator', 'input', '10.1.2.3/24', '.', '10.1.2.255'],
  ['korean-number-converter', 'input', '12345', '.', '12,345'],
  ['phone-parser-and-formatter', 'input', '+14155552671', '.', '415'],

  ['base-converter', 'input', '31', 'input >> nth=2', '11111'],
  ['roman-numeral-converter', 'input', '49', '.result', 'XLIX'],
  ['hash-text', 'textarea', 'abc', 'input', '900150983cd24fb0d6963f7d28e17f72'],
  ['base64-string-converter', 'textarea', 'Hello', 'textarea >> nth=1', 'SGVsbG8='],
  ['case-converter', 'input', 'red cat', 'input >> nth=2', 'RED CAT'],
  ['url-encoder', 'textarea', 'a/b c', 'textarea >> nth=1', 'a%2Fb%20c'],
  ['html-entities', 'textarea', '<b>', 'textarea >> nth=1', '&lt;b&gt;'],
  ['slugify-string', 'textarea', 'Red Cat', 'textarea >> nth=1', 'red-cat'],
  ['ipv4-address-converter', 'input', '127.0.0.1', 'input >> nth=1', '2130706433'],
  ['markdown-to-html', 'textarea', '# QA headline', 'pre', '<h1>QA headline</h1>'],
  ['json-minify', 'textarea', '{ "probe" : 42 }', 'pre', '{"probe":42}'],
  ['json-prettify', 'textarea', '{"probe":42}', 'pre', '"probe": 42'],
  ['json-to-xml', 'textarea', '{"probe":"value"}', 'pre', '<probe>value</probe>'],
  ['xml-to-json', 'textarea', '<probe>value</probe>', 'pre', '"value"'],
  ['docker-run-to-docker-compose-converter', 'textarea', 'docker run alpine:3', 'pre', 'alpine:3'],
  ['sql-prettify', 'textarea', 'select probe from items', 'pre', 'SELECT'],
  ['xml-formatter', 'textarea', '<a><b>probe</b></a>', 'pre', '  <b>probe</b>'],
  ['yaml-prettify', 'textarea', 'probe: [1, 2]', 'pre', '- 2'],
  ['numeronym-generator', 'input', 'internationalization', 'input >> nth=1', 'i18n'],
  ['basic-auth-generator', 'input', 'abc', '.', 'Authorization: Basic YWJjOg=='],
  ['math-evaluator', 'textarea', '6 * 7', '.', '42'],
  ['env-to-json', 'textarea', 'QA_KEY=delta', 'pre', '"QA_KEY": "delta"'],
  ['cookie-parser', 'textarea', 'probe=delta', 'pre', 'delta'],
  ['csv-to-json', 'textarea', 'name\n"Lee, Ada"', 'pre', 'Lee, Ada'],
  ['html-to-text', 'textarea', '<strong>QA</strong> probe', 'pre', 'QA probe'],
  ['word-frequency-counter', 'textarea', 'probe probe', 'tbody', '2'],
  ['hangul-keyboard-converter', 'textarea', 'gksrmf', 'pre', '한글'],
  ['korean-byte-counter', 'textarea', '한글', '.', '6'],
  ['hangul-jamo-tool', 'textarea', '한', 'pre', 'ㅎ'],
  ['email-normalizer', 'textarea', 'qa.test+tag@gmail.com', 'textarea >> nth=1', 'qatest@gmail.com'],
];

for (const [slug, input, value, output, expected] of conversions) {
  test(`${slug} returns the expected result for a custom input`, async ({ page }) => {
    await page.goto(`/${slug}`);
    const tool = page.locator('.tool-content');
    await tool.locator(input).first().fill(value);
    await tool.locator(input).first().blur();
    if (output.startsWith('input') || output.startsWith('textarea')) {
      await expect(tool.locator(output).first()).toHaveValue(expected);
    }
    else {
      await expect(output === '.' ? tool : tool.locator(output).first()).toContainText(expected);
    }
  });
}
