CREATE TABLE IF NOT EXISTS kpi_snapshots (
 id TEXT PRIMARY KEY,
 module_key TEXT NOT NULL,
 source_label TEXT NOT NULL,
 source_url TEXT NOT NULL,
 captured_at TEXT NOT NULL,
 status TEXT NOT NULL,
 metrics_json TEXT,
 note TEXT
);
CREATE INDEX IF NOT EXISTS idx_kpi_snapshots_module_time ON kpi_snapshots(module_key,captured_at DESC);
CREATE TABLE IF NOT EXISTS agent_insights (
 id TEXT PRIMARY KEY,
 module_key TEXT NOT NULL,
 created_at TEXT NOT NULL,
 priority TEXT NOT NULL,
 title TEXT NOT NULL,
 message TEXT NOT NULL,
 evidence_json TEXT,
 mode TEXT NOT NULL DEFAULT 'rule-based',
 source_url TEXT NOT NULL,
 dedupe_key TEXT NOT NULL UNIQUE
);
CREATE INDEX IF NOT EXISTS idx_agent_insights_created ON agent_insights(created_at DESC);