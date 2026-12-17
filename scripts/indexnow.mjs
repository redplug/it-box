// Tells IndexNow search engines (Bing, Naver, Yandex, Seznam and others) which it-box pages changed.
// Google does not use IndexNow; it reads sitemap.xml.
// Usage: node scripts/indexnow.mjs [--all] [--days=N]
//   default: pages whose sitemap lastmod is within the last N days (3), plus the home page
//   --all:   every URL in the sitemap (use once after first setup, or after a big change)
import process from 'node:process';
import { pathToFileURL } from 'node:url';

export const INDEXNOW_KEY = '1cd99d7fef6b640e40ad13cf1b181b5e';
const SITE_URL = (process.env.SITE_URL ?? 'https://it-box.dev').replace(/\/+$/, '');
const ENDPOINT = 'https://api.indexnow.org/indexnow';

export function parseSitemap(xml) {
  return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, entry]) => ({
    loc: entry.match(/<loc>([^<]+)<\/loc>/)?.[1]?.trim() ?? '',
    lastmod: entry.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1]?.trim() ?? '',
  })).filter(entry => entry.loc);
}

export function selectUrls(entries, { all = false, days = 3, now = new Date(), siteUrl = SITE_URL } = {}) {
  if (all) {
    return entries.map(entry => entry.loc);
  }
  const cutoff = new Date(now.getTime() - days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const recent = entries.filter(entry => entry.lastmod && entry.lastmod >= cutoff).map(entry => entry.loc);
  return [...new Set([`${siteUrl}/`, ...recent])];
}

async function main() {
  const args = process.argv.slice(2);
  const all = args.includes('--all');
  const days = Number(args.find(arg => arg.startsWith('--days='))?.slice('--days='.length) ?? 3);

  const sitemapResponse = await fetch(`${SITE_URL}/sitemap.xml`);
  if (!sitemapResponse.ok) {
    throw new Error(`sitemap.xml returned ${sitemapResponse.status}`);
  }
  const urlList = selectUrls(parseSitemap(await sitemapResponse.text()), { all, days });

  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: new URL(SITE_URL).host,
      key: INDEXNOW_KEY,
      keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`,
      urlList,
    }),
  });
  console.log(`IndexNow: submitted ${urlList.length} URL(s), HTTP ${response.status}`);
  urlList.forEach(url => console.log(`  ${url}`));
  // 200 = accepted, 202 = accepted while the key is being checked.
  if (response.status !== 200 && response.status !== 202) {
    console.error(await response.text());
    process.exit(1);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  await main();
}
