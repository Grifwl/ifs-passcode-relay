-- Telegram ids of people who deleted their data in the last 24 hours, so
-- that they can't come back to the same event as someone new. Nothing here
-- links them to what they did, and the row is deleted once it expires.
CREATE TABLE deleted_users (
  user_id INTEGER PRIMARY KEY,
  -- Unix time, in seconds.
  blocked_until INTEGER NOT NULL
);
