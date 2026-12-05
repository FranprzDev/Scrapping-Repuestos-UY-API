import { test } from 'node:test';
import * as assert from 'node:assert/strict';
import { productionDomainFallbackUrls } from './scraping.scheduler';
import { FEYVI_CATALOG_SITES } from './dto/catalog-request.dto';

test('el scheduler semanal incluye todas las categorías Feyvi y respeta selección/exclusiones', () => {
  const all = productionDomainFallbackUrls(['all'], new Set());
  assert.deepEqual(all.filter(url => url.includes('feyvi.com.uy')), [...FEYVI_CATALOG_SITES]);
  assert.deepEqual(productionDomainFallbackUrls(['feyvi'], new Set()), [...FEYVI_CATALOG_SITES]);
  assert.equal(productionDomainFallbackUrls(['selvir'], new Set()).some(url => url.includes('feyvi.com.uy')), false);
  assert.deepEqual(productionDomainFallbackUrls(['feyvi'], new Set(['feyvi.com.uy'])), []);
});
