CREATE TABLE time_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  entry_date   TEXT NOT NULL,
  start_time   TEXT,
  end_time     TEXT,
  hours        REAL NOT NULL,
  description  TEXT NOT NULL DEFAULT '',
  created_at   TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at   TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_time_entries_date ON time_entries(entry_date);

CREATE TABLE settings (
  id                  INTEGER PRIMARY KEY CHECK (id = 1),
  hourly_rate         REAL NOT NULL DEFAULT 0,
  currency            TEXT NOT NULL DEFAULT 'USD',
  period_type         TEXT NOT NULL DEFAULT 'weekly',
  period_anchor       TEXT NOT NULL DEFAULT (date('now')),
  custom_period_days  INTEGER NOT NULL DEFAULT 14,
  updated_at          TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT INTO settings (id) VALUES (1);
