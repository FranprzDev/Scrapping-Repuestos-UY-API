const assert = require('node:assert/strict');
const { Client } = require('pg');
const path = require('node:path');
const { runner } = require('node-pg-migrate');
const { migrate, migrationOrder, databaseUrl, LATE, SUCCESSOR, KNOWN_HASHES } = require('./db-migrate.cjs');

function localTestDatabase(value) {
  if (!value) throw new Error('Set TEST_DATABASE_URL and TEST_LEGACY_DATABASE_URL to disposable local databases');
  const url = new URL(value);
  if (!['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname) || !/^\/repuestos_stabilization(?:_legacy)?$/.test(url.pathname)) {
    throw new Error('Validation is restricted to the named disposable localhost databases');
  }
  return value;
}

async function prepare(connectionString, legacy) {
  const url = new URL(connectionString);
  const database = url.pathname.slice(1);
  url.pathname = '/postgres';
  const admin = new Client({ connectionString: url.toString() });
  await admin.connect();
  try {
    if (!(await admin.query('SELECT 1 FROM pg_database WHERE datname=$1', [database])).rowCount) {
      await admin.query(`CREATE DATABASE "${database}"`); // names validated by localTestDatabase
    }
  } finally { await admin.end(); }
  const check = new Client({ connectionString });
  await check.connect();
  let hasHistory;
  try { hasHistory = (await check.query("SELECT to_regclass('public.pgmigrations') AS name")).rows[0].name; }
  finally { await check.end(); }
  if (hasHistory) return;
  // Only test setup uses the unchanged legacy bootstrap to represent a deployed
  // database. New schema changes still come exclusively from versioned migrations.
  const { PostgresService } = require('../dist/scraping/jobs/postgres.service.js');
  const previous = process.env.DATABASE_URL;
  process.env.DATABASE_URL = connectionString;
  const bootstrap = new PostgresService();
  if (previous === undefined) delete process.env.DATABASE_URL; else process.env.DATABASE_URL = previous;
  try { await bootstrap.ensureCatalogTables(); } finally { await bootstrap.onModuleDestroy(); }
  const options = { databaseUrl: connectionString, dir: path.resolve(__dirname, '../migrations'), migrationsTable: 'pgmigrations', direction: 'up', log: () => {} };
  await runner({ ...options, ignorePattern: legacy ? '(1792167400000_.*|1796472.*)' : '1796472.*' });
  if (legacy) await assert.rejects(runner(options), /Not run migration 1792167400000_.*preceding already run migration 1792167600000_/);
}

async function validate(connectionString, legacy = false) {
  await prepare(connectionString, legacy);
  const db = new Client({ connectionString });
  await db.connect();
  try {
    const sentinel = { sku: 'SAFE-1', productName: 'Óptica Chevrolet', price: '341', availability: 'in_stock' };
    await db.query(`INSERT INTO scraping_inventory (id, site, source_url, product, search_text)
      VALUES ('stabilization-sentinel', 'https://www.feyvi.com.uy/repuestos/a/', 'https://feyvi.com.uy/repuestos/a/b/sentinel/', $1, 'legacy')
      ON CONFLICT (source_url) DO NOTHING`, [JSON.stringify(sentinel)]);
    await db.query(`INSERT INTO scraping_inventory (id, site, source_url, product, search_text)
      VALUES ('stabilization-category', 'https://www.feyvi.com.uy/repuestos/a/',
        'https://feyvi.com.uy/repuestos/carroceria/estructura/page-2', $1, 'legacy') ON CONFLICT (source_url) DO NOTHING`, [JSON.stringify(sentinel)]);
    await migrate({ connectionString, log: () => {} });
    assert.equal((await migrate({ connectionString, log: () => {} })).length, 0);
    assert.deepEqual((await db.query("SELECT product FROM scraping_inventory WHERE id='stabilization-sentinel'")).rows[0].product, sentinel);
    assert.deepEqual((await db.query("SELECT product FROM scraping_inventory WHERE id='stabilization-category'")).rows[0].product, { ...sentinel, catalogQuality: 'placeholder' });
    const indexes = (await db.query("SELECT indexname FROM pg_indexes WHERE indexname LIKE 'scraping_inventory_provider_%' ORDER BY indexname")).rows.map(row => row.indexname);
    assert.deepEqual(indexes, ['scraping_inventory_provider_recent_idx', 'scraping_inventory_provider_snapshot_idx']);
    await db.query("SELECT pg_advisory_lock(7241865325823964)");
    try { await assert.rejects(migrate({ connectionString, log: () => {} }), /Another migration is already running/); }
    finally { await db.query('SELECT pg_advisory_unlock(7241865325823964)'); }
    await db.query("UPDATE scraping_inventory SET product=product || '{\"changed_after_quarantine\":true}'::jsonb WHERE id='stabilization-category'");
    await assert.rejects(migrate({ connectionString, direction: 'down', count: 1, log: () => {} }), /concurrent change/);
    assert.equal((await db.query("SELECT product->>'changed_after_quarantine' AS changed FROM scraping_inventory WHERE id='stabilization-category'")).rows[0].changed, 'true');
    await db.query("UPDATE scraping_inventory SET product=product - 'changed_after_quarantine' WHERE id='stabilization-category'");
    await migrate({ connectionString, direction: 'down', count: 2, log: () => {} });
    assert.equal((await db.query("SELECT count(*)::int AS n FROM pg_indexes WHERE indexname LIKE 'scraping_inventory_provider_%'")).rows[0].n, 0);
    assert.deepEqual((await db.query("SELECT product FROM scraping_inventory WHERE id='stabilization-category'")).rows[0].product, sentinel);
    await migrate({ connectionString, log: () => {} });
    assert.equal((await migrate({ connectionString, log: () => {} })).length, 0);
    assert.deepEqual((await db.query("SELECT product FROM scraping_inventory WHERE id='stabilization-sentinel'")).rows[0].product, sentinel);
    // Representative provider distribution, with no connection to real inventory.
    await db.query(`INSERT INTO scraping_inventory(id, site, source_url, product, search_text, created_at, updated_at)
      SELECT 'pagination-fixture-' || n, CASE WHEN n % 4=0 THEN 'https://www.feyvi.com.uy/repuestos/a/' ELSE 'https://selvir.com.uy/a/' END,
        'https://fixture.invalid/' || n, '{"productName":"fixture","price":"1"}'::jsonb, '',
        '2026-01-01'::timestamptz + n * interval '1 second', '2026-02-01'::timestamptz + n * interval '1 second'
      FROM generate_series(1, 20000) n ON CONFLICT (source_url) DO NOTHING`);
    await db.query('ANALYZE scraping_inventory');
    const { InventoryStoreService } = require('../dist/scraping/inventory/inventory-store.service.js');
    const plans = [];
    const service = new InventoryStoreService({ async query(sql, params) {
      if (sql.includes('FROM image_assets')) return { rows: [] };
      const plan = (await db.query('EXPLAIN (ANALYZE, FORMAT JSON) ' + sql, params)).rows[0]['QUERY PLAN'][0];
      plans.push(plan);
      return db.query(sql, params);
    } });
    for (const snapshotBefore of [undefined, '2026-11-22T00:00:00Z']) {
      const rows = await service.getFilteredPage({ site: 'Feyvi', snapshotBefore }, { limit: 25, offset: 275, lookahead: true });
      assert.equal(rows.length, 26);
    }
    for (const [i, plan] of plans.entries()) {
      const json = JSON.stringify(plan);
      assert.ok(json.includes(i ? 'scraping_inventory_provider_snapshot_idx' : 'scraping_inventory_provider_recent_idx'), json);
      assert.ok(!json.includes('"Node Type":"Sort"'), 'Provider pages must not sort the catalog');
      console.log(JSON.stringify({ pagination: i ? 'snapshot' : 'recent', executionMs: plan['Execution Time'], planningMs: plan['Planning Time'] }));
    }
    console.log(`Validated ${new URL(connectionString).pathname}: up, repeat, down, reapply, advisory lock, product preservation, indexed pages`);
  } finally { await db.end(); }
}

(async () => {
  assert.equal(databaseUrl({}), 'postgresql://postgres:postgres@localhost:5433/repuestos_uy');
  assert.throws(() => databaseUrl({ NODE_ENV: 'production' }), /DATABASE_URL/);
  const names = ['before', LATE, SUCCESSOR, 'after'];
  assert.deepEqual(migrationOrder(['before', LATE], names, {}), { checkOrder: true });
  assert.deepEqual(migrationOrder(['before', SUCCESSOR], names, KNOWN_HASHES), { checkOrder: false });
  assert.deepEqual(migrationOrder(['before', SUCCESSOR, LATE, 'after'], names, KNOWN_HASHES), { checkOrder: false });
  for (const invalid of [['before', 'after'], ['unknown'], ['before', SUCCESSOR, 'after'], ['before', 'before']]) {
    assert.throws(() => migrationOrder(invalid, names, KNOWN_HASHES));
  }
  assert.throws(() => migrationOrder(['before', SUCCESSOR], names, { ...KNOWN_HASHES, [LATE]: 'modified' }));
  await validate(localTestDatabase(process.env.TEST_DATABASE_URL));
  await validate(localTestDatabase(process.env.TEST_LEGACY_DATABASE_URL), true);
})().catch(error => { console.error(error); process.exitCode = 1; });
