/** Match provider filtering and both pagination orders without sorting the catalog. */
exports.up = pgm => pgm.sql(`
  SET LOCAL lock_timeout = '5s';
  SET LOCAL statement_timeout = '120s';
  CREATE INDEX scraping_inventory_provider_recent_idx ON scraping_inventory (
    (regexp_replace(split_part(replace(replace(lower(site), 'https://', ''), 'http://', ''), '/', 1), '^www\\.', '')),
    updated_at DESC, id ASC
  ) WHERE dedup_canonical_id IS NULL;
  CREATE INDEX scraping_inventory_provider_snapshot_idx ON scraping_inventory (
    (regexp_replace(split_part(replace(replace(lower(site), 'https://', ''), 'http://', ''), '/', 1), '^www\\.', '')),
    created_at DESC, id ASC
  ) WHERE dedup_canonical_id IS NULL;
  -- Statistics on a partial expression index alone do not reliably estimate
  -- provider cardinality. A low estimate makes deep offsets sort all matches.
  CREATE STATISTICS scraping_inventory_provider_host_stats ON
    (regexp_replace(split_part(replace(replace(lower(site), 'https://', ''), 'http://', ''), '/', 1), '^www\\.', ''))
    FROM scraping_inventory;
  ANALYZE scraping_inventory;
`);

exports.down = pgm => pgm.sql(`
  DROP STATISTICS IF EXISTS scraping_inventory_provider_host_stats;
  DROP INDEX IF EXISTS scraping_inventory_provider_snapshot_idx;
  DROP INDEX IF EXISTS scraping_inventory_provider_recent_idx;
`);
