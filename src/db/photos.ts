export type PhotoFileKind = "photo" | "document";
export type PhotoUploadStatus = "pending" | "cut" | "whole" | "discarded";

/** One image sent by an event's administrator. */
export interface PhotoUpload {
  id: number;
  eventId: number;
  /** The image as it was sent. */
  fileId: string;
  fileKind: PhotoFileKind;
  status: PhotoUploadStatus;
}

interface PhotoUploadRow {
  id: number;
  event_id: number;
  file_id: string;
  file_kind: string;
  status: string;
}

function fromRow(row: PhotoUploadRow): PhotoUpload {
  return {
    id: row.id,
    eventId: row.event_id,
    fileId: row.file_id,
    fileKind: row.file_kind as PhotoFileKind,
    status: row.status as PhotoUploadStatus,
  };
}

/** How many images have been uploaded for an event, and by a user in the last 24 hours. */
export async function countUploads(
  db: D1Database,
  eventId: number,
  userId: number
): Promise<{ forEvent: number; byUser: number }> {
  const row = await db
    .prepare(
      `SELECT
         (SELECT COUNT(*) FROM photo_uploads WHERE event_id = ?) AS for_event,
         (SELECT COUNT(*) FROM photo_uploads WHERE user_id = ? AND created_at > datetime('now', '-1 day')) AS by_user`
    )
    .bind(eventId, userId)
    .first<{ for_event: number; by_user: number }>();
  return { forEvent: row?.for_event ?? 0, byUser: row?.by_user ?? 0 };
}

/** Records an uploaded image as pending confirmation and returns its id. */
export async function createUpload(
  db: D1Database,
  params: { eventId: number; userId: number; fileId: string; fileKind: PhotoFileKind }
): Promise<number> {
  const row = await db
    .prepare("INSERT INTO photo_uploads (event_id, user_id, file_id, file_kind) VALUES (?, ?, ?, ?) RETURNING id")
    .bind(params.eventId, params.userId, params.fileId, params.fileKind)
    .first<{ id: number }>();
  return row!.id;
}

/** Stores the photos cut from an upload, given in position order. */
export async function savePhotos(db: D1Database, uploadId: number, fileIds: string[]): Promise<void> {
  await db.batch(
    fileIds.map((fileId, i) =>
      db.prepare("INSERT INTO portal_photos (upload_id, position, file_id) VALUES (?, ?, ?)").bind(uploadId, i + 1, fileId)
    )
  );
}

/** Fetches an upload by id. */
export async function getUpload(db: D1Database, uploadId: number): Promise<PhotoUpload | null> {
  const row = await db.prepare("SELECT * FROM photo_uploads WHERE id = ?").bind(uploadId).first<PhotoUploadRow>();
  return row ? fromRow(row) : null;
}

/**
 * Settles a pending upload. Returns false if it had already been settled,
 * so that tapping a button twice shares the photos only once.
 */
export async function settleUpload(
  db: D1Database,
  uploadId: number,
  status: Exclude<PhotoUploadStatus, "pending">
): Promise<boolean> {
  const result = await db
    .prepare("UPDATE photo_uploads SET status = ? WHERE id = ? AND status = 'pending'")
    .bind(status, uploadId)
    .run();
  return result.meta.changes > 0;
}

/** The upload an event currently uses, or null if none has been shared. */
export async function getSharedUpload(db: D1Database, eventId: number): Promise<PhotoUpload | null> {
  const row = await db
    .prepare("SELECT * FROM photo_uploads WHERE event_id = ? AND status IN ('cut', 'whole') ORDER BY id DESC LIMIT 1")
    .bind(eventId)
    .first<PhotoUploadRow>();
  return row ? fromRow(row) : null;
}

/**
 * Every photo an event currently shares, by position. Empty if it shares
 * none, or a whole image instead (see `getSharedUpload`).
 */
export async function getSharedPhotos(db: D1Database, eventId: number): Promise<Map<number, string>> {
  const { results } = await db
    .prepare(
      `SELECT position, file_id FROM portal_photos
       WHERE upload_id = (
         SELECT id FROM photo_uploads WHERE event_id = ? AND status IN ('cut', 'whole') ORDER BY id DESC LIMIT 1
       )
       ORDER BY position`
    )
    .bind(eventId)
    .all<{ position: number; file_id: string }>();
  return new Map(results.map((r) => [r.position, r.file_id]));
}

/** Every photo of an upload, by position. */
export async function getPhotos(db: D1Database, uploadId: number): Promise<Map<number, string>> {
  const { results } = await db
    .prepare("SELECT position, file_id FROM portal_photos WHERE upload_id = ? ORDER BY position")
    .bind(uploadId)
    .all<{ position: number; file_id: string }>();
  return new Map(results.map((r) => [r.position, r.file_id]));
}
