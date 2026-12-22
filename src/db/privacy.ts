import { DELETION_BLOCK_HOURS } from "../domain/deletedUser.js";

/** Stands in for the name of a deleted user next to the values they reported. */
const ANONYMOUS_NAME = "👤";

/**
 * A random id for whoever deletes their data. Negative, so that it can
 * never be a real Telegram user's.
 */
function anonymousId(): number {
  const [high, low] = crypto.getRandomValues(new Uint32Array(2));
  return -((high! % 2 ** 20) * 2 ** 32 + low! + 1);
}

/**
 * Deletes everything that identifies a user: their account, membership,
 * history and any request in progress.
 *
 * What an event needs to keep working stays, moved to a random id with no
 * name: the values they reported, whether those are trusted or discarded,
 * the positions they resolved and the images they sent. Moving it to an id
 * of its own, instead of a shared one, keeps support counts right when
 * several people delete their data.
 *
 * The id alone is kept for a while in `deleted_users`, so that they can't
 * come back to the same event as someone new. The anonymous user gets a
 * fixed creation date: the real one would match the start of that block
 * and give away who it was.
 *
 * Runs as a single transaction, so it can't be left half done. The caller
 * must first hand over any active event the user administers.
 */
export async function deleteUserData(db: D1Database, userId: number): Promise<void> {
  const anonymous = anonymousId();
  const move = (sql: string) => db.prepare(sql).bind(anonymous, userId);
  const remove = (sql: string) => db.prepare(sql).bind(userId);
  await db.batch([
    db.prepare("INSERT INTO users (user_id, created_at) VALUES (?, '1970-01-01 00:00:00')").bind(anonymous),
    db
      .prepare("UPDATE passcode_reports SET user_id = ?, display_name_snapshot = ? WHERE user_id = ?")
      .bind(anonymous, ANONYMOUS_NAME, userId),
    move("UPDATE passcode_resolutions SET resolved_by = ? WHERE resolved_by = ?"),
    move("UPDATE event_trust SET user_id = ? WHERE user_id = ?"),
    // Handing over the event a moment ago recorded when, which would match
    // the start of the block too.
    move("UPDATE event_trust SET set_by = ?, set_at = '1970-01-01 00:00:00' WHERE set_by = ?"),
    move("UPDATE events SET admin_user_id = ? WHERE admin_user_id = ?"),
    move("UPDATE photo_uploads SET user_id = ? WHERE user_id = ?"),
    // A claim against them holds the id of their chat, which in a private
    // chat is their own. Whoever made it can claim again.
    remove(
      "DELETE FROM admin_claim_candidates WHERE event_id IN (SELECT event_id FROM admin_claims WHERE notify_chat_id = ?)"
    ),
    remove("DELETE FROM admin_claims WHERE notify_chat_id = ?"),
    remove("DELETE FROM admin_claim_candidates WHERE user_id = ?"),
    remove("DELETE FROM pending_newevents WHERE user_id = ?"),
    remove("DELETE FROM participant_history WHERE user_id = ?"),
    remove("DELETE FROM participants WHERE user_id = ?"),
    remove("DELETE FROM users WHERE user_id = ?"),
    db
      .prepare("INSERT OR REPLACE INTO deleted_users (user_id, blocked_until) VALUES (?, unixepoch() + ?)")
      .bind(userId, DELETION_BLOCK_HOURS * 3600),
  ]);
}

/** Hours left, rounded up, until someone who deleted their data can use the bot again, or null if they already can. */
export async function getDeletionBlock(db: D1Database, userId: number): Promise<number | null> {
  const seconds = await db
    .prepare("SELECT blocked_until - unixepoch() AS seconds FROM deleted_users WHERE user_id = ? AND blocked_until > unixepoch()")
    .bind(userId)
    .first<number>("seconds");
  return seconds === null ? null : Math.ceil(seconds / 3600);
}

/** Deletes the ids whose block is over, the last trace of whoever deleted their data. */
export async function deleteExpiredBlocks(db: D1Database): Promise<void> {
  await db.prepare("DELETE FROM deleted_users WHERE blocked_until <= unixepoch()").run();
}
