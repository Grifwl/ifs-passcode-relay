-- The portal photos of an event: each image an administrator sends is one
-- upload, cut into one photo per passcode position. An event uses its
-- latest upload whose status isn't 'pending' or 'discarded'. Only
-- Telegram file ids are stored; the images stay on Telegram's servers.
CREATE TABLE photo_uploads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id INTEGER NOT NULL REFERENCES events(id),
  user_id INTEGER NOT NULL REFERENCES users(user_id),
  -- The image as it was sent, to share it whole if it can't be cut up.
  file_id TEXT NOT NULL,
  file_kind TEXT NOT NULL CHECK (file_kind IN ('photo', 'document')),
  -- 'cut': shared as one photo per position. 'whole': shared as a single image.
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'cut', 'whole', 'discarded')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_photo_uploads_event ON photo_uploads(event_id);
CREATE INDEX idx_photo_uploads_user ON photo_uploads(user_id, created_at);

CREATE TABLE portal_photos (
  upload_id INTEGER NOT NULL REFERENCES photo_uploads(id),
  position INTEGER NOT NULL,
  file_id TEXT NOT NULL,
  PRIMARY KEY (upload_id, position)
) WITHOUT ROWID;
