import 'reflect-metadata';
import assert from 'node:assert/strict';
import test from 'node:test';
import { Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ScrapingController } from './scraping.controller';
import { ScrapingService } from './scraping.service';
import { CatalogScrapingService } from './catalog-scraping.service';
import { JobQueueService } from './jobs/job.queue';
import { ScrapingSchedulerService } from './scraping.scheduler';

test('HTTP authorization for every mutation, isolated from databases and providers', async () => {
  let executions = 0;
  const result = () => { executions++; return { id: 'local-job', status: 'queued' }; };
  @Module({ controllers: [ScrapingController], providers: [
    { provide: ScrapingService, useValue: { scrape: result, crawl: result, extract: result } },
    { provide: JobQueueService, useValue: { enqueue: async () => result() } },
    { provide: CatalogScrapingService, useValue: { resetCatalogData: result, refreshCompatibility: result } },
    { provide: ScrapingSchedulerService, useValue: {} },
  ] }) class LocalHttpModule {}
  const keys = ['SCRAPING_SCRAPE_TOKEN', 'SCRAPING_SYNC_TOKEN', 'SCRAPING_ADMIN_TOKEN', 'SCRAPING_DESTRUCTIVE_TOKEN', 'SCRAPING_RESET_ENABLED'];
  const prior = keys.map(k => process.env[k]);
  process.env.SCRAPING_SCRAPE_TOKEN = 'local-scrape';
  process.env.SCRAPING_SYNC_TOKEN = 'local-sync';
  process.env.SCRAPING_ADMIN_TOKEN = 'local-admin';
  process.env.SCRAPING_DESTRUCTIVE_TOKEN = 'local-destructive';
  delete process.env.SCRAPING_RESET_ENABLED;
  const app = await NestFactory.create(LocalHttpModule, { logger: false });
  try {
    await app.listen(0, '127.0.0.1');
    const url = await app.getUrl();
    const cases = [
      ['scraping/scrape', 'scrape'], ['scraping/crawl', 'scrape'], ['scraping/extract', 'scrape'],
      ['scraping/catalog/run', 'scrape'], ['scraping/inventory/refresh', 'sync'],
      ['scraping/inventory/reset', 'destructive'], ['scraping/inventory/compatibility-refresh', 'admin'],
      ['scraping/inventory/refresh-existing-links?site=feyvi', 'sync'], ['scraping/production/run', 'sync'],
      ['scraping/quick-run', 'scrape'], ['start-scrapping-uy', 'scrape'],
    ];
    const call = (path: string, token?: string) => fetch(`${url}/${path}`, { method: 'POST', headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify({ url: 'https://www.feyvi.com.uy/' }) });
    for (const [path, scope] of cases) {
      const before = executions;
      assert.equal((await call(path)).status, 401, path);
      assert.equal((await call(path, 'invalid')).status, 401, path);
      assert.equal((await call(path, scope === 'admin' ? 'local-sync' : 'local-admin')).status, 401, path);
      assert.equal(executions, before, `unauthorized execution: ${path}`);
      const allowed = await call(path, `local-${scope}`);
      if (scope === 'destructive') {
        assert.equal(allowed.status, 401);
        assert.equal(executions, before);
      } else {
        assert.ok(allowed.status >= 200 && allowed.status < 300, `${path}: ${allowed.status}`);
        assert.equal(executions, before + 1);
      }
    }
    process.env.SCRAPING_RESET_ENABLED = 'true';
    assert.equal((await call('scraping/inventory/reset', 'local-destructive')).status, 200);
    assert.equal((await fetch(`${url}/health`)).status, 200);
  } finally {
    await app.close();
    keys.forEach((key, index) => { if (prior[index] === undefined) delete process.env[key]; else process.env[key] = prior[index]; });
  }
});
