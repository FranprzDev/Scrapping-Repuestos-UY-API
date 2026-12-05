import 'reflect-metadata';
import assert from 'node:assert/strict';
import test from 'node:test';
import { authorizedMutation, MutationScope } from './mutation-auth';
import { ScrapingController } from './scraping.controller';

test('all controller mutations require an explicit permission', () => {
  let mutations = 0;
  for (const name of Object.getOwnPropertyNames(ScrapingController.prototype)) {
    const handler = (ScrapingController.prototype as unknown as Record<string, object>)[name];
    if (Reflect.getMetadata('method', handler) === 1) {
      mutations++;
      assert.ok(Reflect.getMetadata('scraping:mutation-scope', handler), name);
    }
  }
  assert.equal(mutations, 11);
});

test('missing credentials reject in every environment and scopes are independent', () => {
  const scopes: MutationScope[] = ['scrape', 'sync', 'admin', 'destructive'];
  const env = { SCRAPING_SCRAPE_TOKEN: 'scrape-only', SCRAPING_SYNC_TOKEN: 'sync-only', SCRAPING_ADMIN_TOKEN: 'admin-only', SCRAPING_DESTRUCTIVE_TOKEN: 'reset-only', SCRAPING_RESET_ENABLED: 'true' };
  for (const scope of scopes) {
    assert.equal(authorizedMutation(scope, undefined, env), false);
    assert.equal(authorizedMutation(scope, 'anything', {}), false);
    assert.equal(authorizedMutation(scope, 'wrong', env), false);
  }
  assert.equal(authorizedMutation('scrape', 'scrape-only', env), true);
  assert.equal(authorizedMutation('sync', 'scrape-only', env), false);
  assert.equal(authorizedMutation('admin', 'admin-only', env), true);
  assert.equal(authorizedMutation('destructive', 'reset-only', env), true);
  assert.equal(authorizedMutation('destructive', 'reset-only', { ...env, SCRAPING_RESET_ENABLED: 'false' }), false);
  assert.equal(authorizedMutation('sync', 'legacy', { INVENTORY_REFRESH_TOKEN: 'legacy' }), true);
  assert.equal(authorizedMutation('scrape', 'legacy', { INVENTORY_REFRESH_TOKEN: 'legacy' }), false);
});
