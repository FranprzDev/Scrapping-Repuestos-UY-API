/** Keep category pages and all original fields, excluding them from product APIs. */
exports.up = pgm => pgm.sql(`
  SET LOCAL lock_timeout = '5s';
  SET LOCAL statement_timeout = '120s';
  CREATE TABLE scraping_inventory_feyvi_pagination_quarantine (
    inventory_id TEXT PRIMARY KEY,
    source_url TEXT NOT NULL,
    before_product JSONB NOT NULL,
    after_product JSONB NOT NULL
  );
  INSERT INTO scraping_inventory_feyvi_pagination_quarantine
    (inventory_id, source_url, before_product, after_product)
  SELECT id, source_url, product, product || '{"catalogQuality":"placeholder"}'::jsonb
  FROM scraping_inventory
  WHERE source_url ~* '^https?://(www\\.)?feyvi\\.com\\.uy/repuestos/([^/?#]+/){1,2}page-[0-9]+/?$'
  FOR UPDATE;

  UPDATE scraping_inventory inventory SET product = backup.after_product
  FROM scraping_inventory_feyvi_pagination_quarantine backup
  WHERE inventory.id = backup.inventory_id AND inventory.product = backup.before_product;
`);

exports.down = pgm => pgm.sql(`
  SET LOCAL lock_timeout = '5s';
  DO $$ BEGIN
    PERFORM 1 FROM scraping_inventory inventory
      JOIN scraping_inventory_feyvi_pagination_quarantine backup ON inventory.id = backup.inventory_id
      FOR UPDATE OF inventory;
    IF EXISTS (
      SELECT 1 FROM scraping_inventory_feyvi_pagination_quarantine backup
      LEFT JOIN scraping_inventory inventory ON inventory.id = backup.inventory_id
      WHERE inventory.product IS DISTINCT FROM backup.after_product
    ) THEN RAISE EXCEPTION 'Feyvi quarantine rollback blocked by a concurrent change or missing row'; END IF;
  END $$;
  UPDATE scraping_inventory inventory SET product = backup.before_product
  FROM scraping_inventory_feyvi_pagination_quarantine backup
  WHERE inventory.id = backup.inventory_id;
  DROP TABLE scraping_inventory_feyvi_pagination_quarantine;
`);
