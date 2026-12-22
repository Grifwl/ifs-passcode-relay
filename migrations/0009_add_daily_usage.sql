-- Rows this Worker has read from and written to D1 on each UTC day, the
-- period Cloudflare's free-plan limits are measured over. Lets the bot
-- warn its operator before a limit is reached (see CLAUDE.md "Database
-- usage"). `alerted` keeps that warning to one per day.
CREATE TABLE daily_usage (
  day TEXT PRIMARY KEY,
  rows_read INTEGER NOT NULL DEFAULT 0,
  rows_written INTEGER NOT NULL DEFAULT 0,
  alerted INTEGER NOT NULL DEFAULT 0
) WITHOUT ROWID;
