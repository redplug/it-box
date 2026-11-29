import { expect, test } from '@playwright/test';

test.use({
  permissions: ['camera', 'microphone'],
  launchOptions: { args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] },
});
test.skip(({ browserName }) => browserName !== 'chromium', 'Chromium provides the synthetic camera fixture.');

test('camera-recorder captures a frame from a virtual device', async ({ page }) => {
  await page.goto('/camera-recorder');
  await page.getByText('Grant permission', { exact: true }).click();
  await page.getByText('Start webcam', { exact: true }).click();
  await expect.poll(() => page.locator('video').evaluate(el => (el as HTMLVideoElement).videoWidth)).toBeGreaterThan(0);
  await page.getByText('Take screenshot', { exact: true }).click();
  await expect(page.getByAltText('screenshot')).toHaveAttribute('src', /^data:image\/png;base64,/);
});
