-- View counts
CREATE TABLE IF NOT EXISTS blog_views (
  slug TEXT PRIMARY KEY,
  view_count INTEGER DEFAULT 0,
  last_viewed_at TEXT DEFAULT (datetime('now'))
);

-- Clap counts
CREATE TABLE IF NOT EXISTS blog_claps (
  slug TEXT PRIMARY KEY,
  clap_count INTEGER DEFAULT 0
);
