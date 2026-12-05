#!/usr/bin/env node

const apiBaseUrl = process.env.SCRAPER_API_BASE_URL ?? 'http://localhost:3001';
const target = new URL(apiBaseUrl);
if (target.username || target.password || target.search || target.hash ||
    (target.protocol !== 'https:' && !(target.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(target.hostname)))) {
  console.error('[scrape:daily] Use HTTPS, or HTTP on localhost, without embedded credentials or query parameters');
  process.exit(1);
}
const endpoint = `${apiBaseUrl.replace(/\/+$/, '')}/scraping/catalog/run`;

const payload = {
  maxPagesPerSite: toNumber(process.env.SCRAPE_MAX_PAGES_PER_SITE, 30),
  maxProductsPerSite: toNumber(process.env.SCRAPE_MAX_PRODUCTS_PER_SITE, 150),
  siteConcurrency: toNumber(process.env.SCRAPE_SITE_CONCURRENCY, 2),
};

if (process.env.SCRAPE_URLS) {
  payload.urls = process.env.SCRAPE_URLS.split(',')
    .map((url) => url.trim())
    .filter(Boolean);
}

const startedAt = Date.now();
const token = process.env.SCRAPING_SCRAPE_TOKEN;
if (!token?.trim()) {
  console.error('[scrape:daily] SCRAPING_SCRAPE_TOKEN is required');
  process.exit(1);
}

try {
  const response = await fetch(endpoint, {
    method: 'POST',
    redirect: 'error',
    signal: AbortSignal.timeout(30_000),
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  const responseText = await response.text();
  if (!response.ok) {
    console.error(`[scrape:daily] HTTP ${response.status}; response body omitted`);
    process.exit(1);
  }

  console.log(`[scrape:daily] completed in ${Date.now() - startedAt}ms`);
  // Upstream responses must never be able to reflect credentials into logs.
} catch (error) {
  console.error(`[scrape:daily] failed: ${formatError(error)}`);
  process.exit(1);
}

function toNumber(input, fallback) {
  const parsed = Number(input);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function formatError(error) {
  return error instanceof Error ? error.message : String(error);
}
