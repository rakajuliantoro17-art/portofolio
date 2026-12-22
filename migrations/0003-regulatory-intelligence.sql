CREATE TABLE IF NOT EXISTS regulatory_scans (
 id TEXT PRIMARY KEY,
 started_at TEXT NOT NULL,
 finished_at TEXT,
 status TEXT NOT NULL,
 source_count INTEGER NOT NULL DEFAULT 0,
 results_json TEXT
);
CREATE INDEX IF NOT EXISTS idx_regulatory_scans_started ON regulatory_scans(started_at DESC);
CREATE TABLE IF NOT EXISTS regulatory_items (
 id TEXT PRIMARY KEY,
 source_key TEXT NOT NULL,
 source_label TEXT NOT NULL,
 title TEXT NOT NULL,
 url TEXT NOT NULL,
 source_url TEXT NOT NULL,
 published_at TEXT,
 discovered_at TEXT NOT NULL,
 doc_type TEXT NOT NULL,
 topic TEXT NOT NULL,
 priority TEXT NOT NULL,
 summary TEXT,
 recommended_action TEXT,
 owner_unit TEXT,
 status TEXT NOT NULL DEFAULT 'needs_review',
 fingerprint TEXT NOT NULL UNIQUE,
 metadata_json TEXT
);
CREATE INDEX IF NOT EXISTS idx_regulatory_items_priority ON regulatory_items(priority,status,discovered_at DESC);
CREATE INDEX IF NOT EXISTS idx_regulatory_items_topic ON regulatory_items(topic,discovered_at DESC);
