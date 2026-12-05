const { readdir, readFile } = require('node:fs/promises');
const { createHash } = require('node:crypto');
const path = require('node:path');
const { Client } = require('pg');
const { runner } = require('node-pg-migrate');

const LATE = '1792167400000_improve_inventory_search_relevance';
const SUCCESSOR = '1792167600000_clear_repuestosavenida_template_descriptions';
const KNOWN_HASHES = {
  [LATE]: 'f4dbab0d15bae3e5387106199d114f11db5bd872f4bffe2639b39babf5eb78ee',
  [SUCCESSOR]: '88c4c43b98e957b0e31d5a8cc29de4388b4ff01ad59f6e2c054238932c726a8d',
};
const LOCK_ID = '7241865325823964'; // node-pg-migrate's standard advisory lock
const migrationsDir = path.resolve(__dirname, '../migrations');

const prefix = (actual, expected) => actual.every((name, i) => name === expected[i]);

/** Preserve strict order, allowing only the two known October migrations to be inverted. */
function migrationOrder(applied, available, hashes) {
  if (new Set(applied).size !== applied.length) throw new Error('Duplicate migration history; inspect before retrying');
  if (prefix(applied, available)) return { checkOrder: true };
  const lateIndex = available.indexOf(LATE);
  if (lateIndex < 0 || available[lateIndex + 1] !== SUCCESSOR) throw new Error('Unexpected migration order; refusing to migrate');
  const legacy = [...available];
  legacy.splice(lateIndex, 2, SUCCESSOR, LATE);
  if (!applied.includes(SUCCESSOR) || !prefix(applied, legacy)
    || Object.entries(KNOWN_HASHES).some(([name, hash]) => hashes[name] !== hash)) {
    throw new Error('Unexpected migration history or changed legacy migration; refusing to migrate');
  }
  return { checkOrder: false };
}

function databaseUrl(env) {
  if (env.DATABASE_URL?.trim()) return env.DATABASE_URL;
  if (env.NODE_ENV === 'production' || env.RAILWAY_ENVIRONMENT_ID) throw new Error('DATABASE_URL is required in production');
  return 'postgresql://postgres:postgres@localhost:5433/repuestos_uy';
}

async function migrate({ connectionString = databaseUrl(process.env), direction = 'up', count, log = console.log } = {}) {
  if (!['up', 'down'].includes(direction) || (count !== undefined && (!Number.isInteger(count) || count < 1))) {
    throw new Error('Usage: node scripts/db-migrate.cjs [up|down] [positive count]');
  }
  const files = (await readdir(migrationsDir, { withFileTypes: true }))
    .filter(entry => (entry.isFile() || entry.isSymbolicLink()) && !entry.name.startsWith('.'))
    .map(entry => entry.name).sort();
  if (files.some(name => !/^\d{13}_.+\.(js|sql)$/.test(name))) throw new Error('Unsupported migration filename; inspect before running');
  const available = files.map(name => name.slice(0, name.lastIndexOf('.')));
  const hashes = Object.fromEntries(await Promise.all(Object.keys(KNOWN_HASHES).map(async name => [
    name, createHash('sha256').update((await readFile(path.join(migrationsDir, `${name}.js`), 'utf8')).replace(/\r\n/g, '\n')).digest('hex'),
  ])));
  const client = new Client({ connectionString });
  let locked = false;
  try {
    await client.connect();
    locked = (await client.query('SELECT pg_try_advisory_lock($1::bigint) AS locked', [LOCK_ID])).rows[0].locked;
    if (!locked) throw new Error('Another migration is already running');
    const table = (await client.query("SELECT to_regclass('public.pgmigrations') AS name")).rows[0].name;
    const applied = table ? (await client.query('SELECT name FROM public.pgmigrations ORDER BY run_on, id')).rows.map(row => row.name) : [];
    const order = migrationOrder(applied, available, hashes);
    if (!order.checkOrder) log('Validated October migration order exception; history and migration files are preserved.');
    // The same connection holds the outer lock while checking history. The runner's
    // reentrant lock remains enabled; concurrent deploys cannot bypass this check.
    return await runner({ dbClient: client, dir: migrationsDir, migrationsTable: 'pgmigrations',
      schema: 'public', direction, count, singleTransaction: true, checkOrder: order.checkOrder, log });
  } finally {
    try { if (locked) await client.query('SELECT pg_advisory_unlock($1::bigint)', [LOCK_ID]); }
    finally { await client.end(); }
  }
}

module.exports = { migrate, migrationOrder, databaseUrl, LATE, SUCCESSOR, KNOWN_HASHES };
if (require.main === module) {
  require('dotenv').config({ quiet: true });
  migrate({ direction: process.argv[2] ?? 'up', count: process.argv[3] === undefined ? undefined : Number(process.argv[3]) })
    .catch(error => { console.error(error.message); process.exitCode = 1; });
}
