CREATE TABLE IF NOT EXISTS player_progress (
  github_id text PRIMARY KEY,
  revision integer NOT NULL DEFAULT 1,
  progress jsonb NOT NULL
);
