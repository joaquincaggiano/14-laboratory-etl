CREATE TABLE IF NOT EXISTS canonical_documents (
  id             TEXT PRIMARY KEY,
  source         TEXT NOT NULL,
  title          TEXT NOT NULL,
  text           TEXT NOT NULL,
  updated_at     TIMESTAMPTZ NOT NULL,
  allowed_groups TEXT[] NOT NULL
);
