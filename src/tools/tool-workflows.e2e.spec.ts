import { Buffer } from 'node:buffer';
import { type Locator, type Page, expect, test } from '@playwright/test';
import QRCode from 'qrcode';

type Check = (tool: Locator, page: Page) => Promise<void>;
const checks: Record<string, Check> = {
  'bcrypt': async (tool) => {
    const inputs = tool.locator('input');
    await inputs.first().fill('test fixture');
    await inputs.nth(3).fill('test fixture');
    await inputs.nth(4).fill(await inputs.nth(2).inputValue());
    await expect(tool.locator('.compare-result')).toHaveClass(/positive/);
  },
  'uuid-generator': async (tool) => {
    await tool.getByText('Refresh', { exact: true }).click();
    await expect(tool.locator('textarea')).toHaveValue(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
  },
  'encryption': async (tool) => {
    const areas = tool.locator('textarea');
    await areas.first().fill('round trip');
    await areas.nth(2).fill(await areas.nth(1).inputValue());
    await expect(areas.last()).toHaveValue('round trip');
  },
  'rsa-key-pair-generator': async (tool) => {
    await expect(tool.locator('pre').first()).toContainText('PUBLIC KEY', { timeout: 20000 });
    await expect(tool.locator('pre').last()).toContainText('PRIVATE KEY');
  },
  'base64-file-converter': async (tool) => {
    await tool.locator('input[type=file]').setInputFiles({ name: 'probe.txt', mimeType: 'text/plain', buffer: Buffer.from('abc') });
    await expect(tool.locator('textarea').last()).toHaveValue(/YWJj$/);
  },
  'device-information': async (tool, page) => {
    await page.setViewportSize({ width: 1031, height: 719 });
    await expect(tool).toContainText('1031 x 719');
  },
  'jwt-parser': async (tool) => {
    const encode = (v: object) => Buffer.from(JSON.stringify(v)).toString('base64url');
    await tool.locator('textarea').fill([encode({ alg: 'HS256' }), encode({ sub: 'qa-reader' }), 'AA'].join('.'));
    await expect(tool.locator('table')).toContainText('qa-reader');
  },
  'mime-types': async (tool) => {
    await expect(tool.locator('tr').filter({ hasText: 'application/pdf' }).first()).toContainText('.pdf');
  },
  'keycode-info': async (tool, page) => {
    await expect(tool.getByText('Press the key on your keyboard', { exact: false })).toBeVisible();
    await page.keyboard.press('z');
    await expect(tool.locator('input').filter({ visible: true }).first()).toBeVisible();
    expect(await tool.locator('input').evaluateAll(inputs => inputs.map(input => (input as HTMLInputElement).value))).toContain('KeyZ');
  },
  'html-wysiwyg-editor': async (tool) => {
    await tool.locator('[contenteditable=true]').fill('QA editor');
    await expect(tool.locator('pre')).toContainText('QA editor');
  },
  'svg-placeholder-generator': async (tool) => {
    await tool.locator('input').first().fill('321');
    await tool.locator('input').first().blur();
    const img = tool.locator('img[alt=Image]');
    await expect.poll(() => img.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBe(321);
  },
  'git-memo': async (tool) => { await expect(tool.locator('pre').filter({ hasText: 'git init' }).first()).toBeVisible(); },
  'regex-memo': async (tool) => { await expect(tool.getByText('Quantifiers', { exact: true }).last()).toBeVisible(); },
  'random-port-generator': async (tool) => {
    await tool.getByText('Refresh').click();
    const port = Number(await tool.locator('.port').innerText());
    expect(port).toBeGreaterThanOrEqual(1024);
    expect(port).toBeLessThanOrEqual(65535);
  },
  'chmod-calculator': async (tool) => {
    await tool.getByRole('checkbox').first().click();
    await expect(tool.locator('input')).toHaveValue(/chmod 400 /);
  },
  'regex-tester': async (tool) => {
    await tool.locator('textarea').first().fill('b+');
    await tool.locator('textarea').last().fill('abbc');
    await expect(tool.locator('table')).toContainText('bb');
  },
  'ipv6-ula-generator': async (tool) => {
    await tool.locator('input').first().fill('00:11:22:33:44:55');
    await expect(tool.locator('input').nth(1)).toHaveValue(/^fd[0-9a-f]{2}(:[0-9a-f]{4}){2}::\/48$/);
  },
  'age-dday-calculator': async (tool) => {
    const inputs = tool.locator('input');
    const start = await inputs.nth(4).inputValue();
    await inputs.last().fill('0');
    await inputs.last().blur();
    await expect(tool.locator('table').last().locator('td').first()).toContainText(start);
  },
  'chronometer': async (tool) => {
    await tool.getByText('Start', { exact: true }).click();
    await expect(tool.locator('.duration')).not.toHaveText('00:00.000');
    await tool.getByText('Stop', { exact: true }).click();
    await tool.getByText('Reset', { exact: true }).click();
    await expect(tool.locator('.duration')).toHaveText('00:00.000');
  },
  'benchmark-builder': async (tool) => {
    await tool.getByPlaceholder('Suite name...').first().fill('QA suite');
    await expect(tool.locator('tr').filter({ hasText: 'QA suite' })).toContainText('7.5');
  },
  'lorem-ipsum-generator': async (tool) => {
    await tool.getByText('Refresh', { exact: true }).click();
    await expect(tool.locator('textarea')).toHaveValue(/^Lorem ipsum/i);
  },
  'ascii-text-drawer': async (tool) => {
    await tool.locator('textarea').first().fill('A');
    await expect(tool.locator('pre')).toContainText('/');
  },
  'text-diff': async (tool) => {
    await expect(tool.locator('.line-insert').first()).toBeVisible();
    await expect(tool.locator('.line-delete').first()).toBeVisible();
  },
  'pdf-signature-checker': async (tool) => {
    await tool.locator('input[type=file]').setInputFiles({ name: 'invalid.pdf', mimeType: 'application/pdf', buffer: Buffer.from('not a PDF') });
    await expect(tool).toContainText('No signatures found');
  },
  'mac-address-generator': async (tool) => {
    await tool.getByTestId('refresh').click();
    await expect(tool.locator('pre')).toHaveText(/^64:16:7F(:[\dA-F]{2}){3}$/i);
  },
  'loan-calculator': async (tool) => {
    const inputs = tool.locator('.n-input-number input');
    await inputs.nth(0).fill('100000000');
    await inputs.nth(1).fill('4');
    await inputs.nth(2).fill('360');
    await inputs.nth(2).blur();
    await expect(tool.locator('table').first()).toContainText('477,415');
    await expect(tool.locator('.n-data-table')).toContainText('360');
    await expect(tool.locator('.n-data-table')).toContainText('0');
  },
  'savings-interest-calculator': async (tool) => {
    const inputs = tool.locator('.n-input-number input');
    await inputs.nth(0).fill('1000000');
    await inputs.nth(1).fill('3.6');
    await inputs.nth(2).fill('12');
    await expect(tool.locator('table')).toContainText('234000');
    await expect(tool.locator('table')).toContainText('36036');
  },
  'vat-calculator': async (tool) => {
    await expect(tool.locator('table')).toContainText('1000000');
    await expect(tool.locator('table')).toContainText('100000');
    await expect(tool.locator('table')).toContainText('1100000');
    await tool.locator('textarea').fill('10999');
    await tool.getByRole('radio', { name: '합계 → 공급가액' }).check();
    await expect(tool.locator('table').last()).toContainText('999');
    await expect(tool.locator('table').last()).toContainText('10000');
  },
  'area-pyeong-converter': async (tool) => {
    const inputs = tool.locator('.n-input-number input');
    await inputs.first().fill('84');
    await expect(inputs.nth(1)).toHaveValue('25.41');
    await inputs.nth(1).fill('32');
    await inputs.nth(1).blur();
    await expect(inputs.first()).toHaveValue('105.79');
  },
  'hourly-wage-converter': async (tool) => {
    const inputs = tool.locator('.n-input-number input');
    await inputs.nth(0).fill('40');
    await inputs.nth(1).fill('10000');
    await inputs.nth(2).fill('2090000');
    await expect(tool).toContainText('209');
    await expect(tool).toContainText('2090000');
    await expect(tool).toContainText('25080000');
    await expect(tool).toContainText('10000');
    await inputs.first().fill('14');
    await expect(tool).toContainText('61');
  },
};

for (const [slug, check] of Object.entries(checks)) {
  test(`exercise /${slug}`, async ({ page }) => {
    await page.goto(`/${slug}`);
    await check(page.locator('.tool-content'), page);
  });
}

for (const slug of ['qrcode-generator', 'wifi-qrcode-generator']) {
  test(`/${slug} renders the expected payload and clears stale output`, async ({ page }) => {
    await page.goto(`/${slug}`);
    const tool = page.locator('.tool-content');
    const wifi = slug === 'wifi-qrcode-generator';
    const input = tool.locator(wifi ? 'input' : 'textarea').first();
    await input.fill(wifi ? 'QA' : ' QA ');
    if (wifi) {
      await tool.locator('input[type=password]').fill('fixture');
    }
    const matrix = QRCode.create(wifi ? 'WIFI:S:QA;T:WPA;P:fixture;;' : ' QA ', { errorCorrectionLevel: 'M' }).modules;
    const expected = Array.from(matrix.data);
    const img = tool.locator('img').first();
    await expect.poll(async () => img.evaluate(async (el, size) => {
      const image = el as HTMLImageElement;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = image.naturalWidth;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(image, 0, 0);
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      const center = (i: number) => Math.floor((i + 4.5) * canvas.width / (size + 8));
      return Array.from({ length: size * size }, (_, i) => Number(pixels[4 * (center(Math.floor(i / size)) * canvas.width + center(i % size))] < 128));
    }, matrix.size)).toEqual(expected);
    await input.fill('');
    await expect(img).toHaveCount(0);
  });
}

test('camera-recorder explains denied permission', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    const devices = Object.assign(new EventTarget(), {
      enumerateDevices: async () => [],
      getUserMedia: async () => {
        throw new DOMException('Denied', 'NotAllowedError');
      },
    });
    Object.defineProperty(navigator, 'mediaDevices', { value: devices });
    Object.defineProperty(navigator, 'permissions', {
      value: { query: async () => Object.assign(new EventTarget(), { state: 'denied' }) },
    });
  });
  await page.goto('/camera-recorder');
  await page.getByText('Grant permission', { exact: true }).click();
  await expect(page.locator('.tool-content')).toContainText('blocked permission');
  expect(errors).toEqual([]);
});

test('search follows language change and survives reopening the tool', async ({ page }) => {
  await page.goto('/');
  await page.locator('.c-select-input').filter({ hasText: '한국어' }).click();
  await page.locator('.c-select-dropdown-option').filter({ hasText: /^English$/ }).click();
  await page.getByRole('button', { name: /search/i }).first().click();
  const search = page.locator('.palette-modal input');
  await search.fill('Chronometer');
  await expect(page.getByRole('option').first()).toContainText('Chronometer');
  await search.press('Enter');
  await expect(page).toHaveURL(/\/chronometer$/);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('.tool-header h1')).toHaveText('Chronometer');
});

test('roman-to-Arabic copy writes the displayed number', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (value: string) => {
          document.body.dataset.copied = value;
        },
      },
    });
  });
  await page.goto('/roman-numeral-converter');
  const tool = page.locator('.tool-content');
  await tool.locator('input').last().fill('XLIX');
  await expect(tool.locator('.result').last()).toHaveText('49');
  await tool.getByRole('button', { name: 'Copy' }).last().click();
  await expect(page.locator('body')).toHaveAttribute('data-copied', '49');
});

test('partial locale uses English fallback for home title', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('locale', 'es'));
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  await expect(page).toHaveTitle('it-box | Online developer tools');
  await expect(page.locator('#home-introduction-title')).toHaveText('Online tools for everyday development');
});
