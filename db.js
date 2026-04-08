import Database from "better-sqlite3";

const db = new Database("usage.db");

db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS usage_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id TEXT NOT NULL,
    tokens_in INTEGER NOT NULL DEFAULT 0,
    tokens_out INTEGER NOT NULL DEFAULT 0,
    model TEXT,
    event TEXT NOT NULL,
    tool_name TEXT,
    timestamp TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_usage_timestamp ON usage_events(timestamp);
`);

// Idempotent migration: add skill_name column if it doesn't exist yet
try {
  db.exec(`ALTER TABLE usage_events ADD COLUMN skill_name TEXT`);
} catch (_) {
  // Column already exists — ignore
}

const insertStmt = db.prepare(`
  INSERT INTO usage_events (session_id, tokens_in, tokens_out, model, event, tool_name, skill_name, timestamp)
  VALUES (@session_id, @tokens_in, @tokens_out, @model, @event, @tool_name, @skill_name, @timestamp)
`);

export function insertEvent(data) {
  const result = insertStmt.run({
    session_id: data.session_id,
    tokens_in: data.tokens_in ?? 0,
    tokens_out: data.tokens_out ?? 0,
    model: data.model ?? null,
    event: data.event,
    tool_name: data.tool_name ?? null,
    skill_name: data.skill_name ?? null,
    timestamp: data.timestamp ?? new Date().toISOString(),
  });
  return result.lastInsertRowid;
}

const usageStmt = db.prepare(`
  SELECT
    COALESCE(SUM(tokens_in), 0) AS total_tokens_in,
    COALESCE(SUM(tokens_out), 0) AS total_tokens_out,
    COALESCE(SUM(tokens_in), 0) + COALESCE(SUM(tokens_out), 0) AS total_tokens,
    COUNT(*) AS event_count
  FROM usage_events
  WHERE timestamp >= datetime('now', ? || ' hours')
`);

export function getUsage(hours = 24) {
  const row = usageStmt.get(`-${hours}`);
  return { ...row, hours };
}

const topToolsStmt = db.prepare(`
  SELECT
    tool_name,
    COALESCE(SUM(tokens_in), 0) AS tokens_in,
    COALESCE(SUM(tokens_out), 0) AS tokens_out,
    COALESCE(SUM(tokens_in), 0) + COALESCE(SUM(tokens_out), 0) AS total_tokens,
    COUNT(*) AS event_count
  FROM usage_events
  WHERE tool_name IS NOT NULL
    AND timestamp >= datetime('now', ? || ' hours')
  GROUP BY tool_name
  ORDER BY total_tokens DESC
  LIMIT 10
`);

export function getTopTools(hours = 24) {
  return topToolsStmt.all(`-${hours}`);
}

const topSkillsStmt = db.prepare(`
  SELECT
    skill_name,
    COALESCE(SUM(tokens_in), 0) AS tokens_in,
    COALESCE(SUM(tokens_out), 0) AS tokens_out,
    COALESCE(SUM(tokens_in), 0) + COALESCE(SUM(tokens_out), 0) AS total_tokens,
    COUNT(*) AS event_count
  FROM usage_events
  WHERE skill_name IS NOT NULL
    AND timestamp >= datetime('now', ? || ' hours')
  GROUP BY skill_name
  ORDER BY total_tokens DESC
  LIMIT 10
`);

export function getTopSkills(hours = 24) {
  return topSkillsStmt.all(`-${hours}`);
}

export default db;
