import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { INDEXNOW_KEY, parseSitemap, selectUrls } from './indexnow.mjs';

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://it-box.dev/</loc><lastmod>2026-12-01</lastmod></url>
  <url><loc>https://it-box.dev/guides/new</loc><lastmod>2026-12-16</lastmod></url>
  <url><loc>https://it-box.dev/guides/old</loc><lastmod>2026-11-10</lastmod></url>
  <url><loc>https://it-box.dev/bcrypt</loc></url>
</urlset>`;

describe('indexnow', () => {
  const entries = parseSitemap(sitemap);

  it('reads loc and optional lastmod from the sitemap', () => {
    expect(entries).toHaveLength(4);
    expect(entries[3]).toEqual({ loc: 'https://it-box.dev/bcrypt', lastmod: '' });
  });

  it('submits the home page and recently changed pages by default', () => {
    const urls = selectUrls(entries, { now: new Date('2026-12-17T12:00:00Z'), siteUrl: 'https://it-box.dev' });
    expect(urls).toEqual(['https://it-box.dev/', 'https://it-box.dev/guides/new']);
  });

  it('submits every page with --all', () => {
    expect(selectUrls(entries, { all: true })).toHaveLength(4);
  });

  it('serves the key file that IndexNow checks', () => {
    const keyFile = new URL(`../public/${INDEXNOW_KEY}.txt`, import.meta.url);
    expect(existsSync(keyFile)).toBe(true);
    expect(readFileSync(keyFile, 'utf8').trim()).toBe(INDEXNOW_KEY);
  });
});
