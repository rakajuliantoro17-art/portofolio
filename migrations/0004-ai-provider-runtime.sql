CREATE TABLE IF NOT EXISTS ai_provider_runs (
  id TEXT PRIMARY KEY,
  agent_key TEXT NOT NULL,
  provider TEXT NOT NULL,
  model TEXT NOT NULL,
  status TEXT NOT NULL,
  started_at TEXT NOT NULL,
  finished_at TEXT,
  latency_ms INTEGER,
  input_tokens INTEGER,
  output_tokens INTEGER,
  result_text TEXT,
  error_code TEXT
);
CREATE INDEX IF NOT EXISTS idx_ai_provider_runs_started ON ai_provider_runs(started_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_provider_runs_agent ON ai_provider_runs(agent_key, started_at DESC);
