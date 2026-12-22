import type { EventTrustStatus } from "../domain/trust.js";
import type { SuccessionCandidate } from "../domain/succession.js";

export interface CandidateRow {
  position: number;
  value: string;
  supporterCount: number;
  /** How many of this value's supporters are flagged 'trusted' for the event. */
  trustedCount: number;
}

/** Distinct candidate values reported for every position of an event, excluding trolled users. */
export async function getCandidates(db: D1Database, eventId: number): Promise<CandidateRow[]> {
  const { results } = await db
    .prepare(
      "SELECT position, value, supporter_count, trusted_count FROM passcode_candidates WHERE event_id = ? ORDER BY position, value"
    )
    .bind(eventId)
    .all<{ position: number; value: string; supporter_count: number; trusted_count: number }>();
  return results.map((r) => ({
    position: r.position,
    value: r.value,
    supporterCount: r.supporter_count,
    trustedCount: r.trusted_count,
  }));
}

/** Candidate values reported at one position, excluding trolled users, most-supported first. */
export async function getCandidatesAtPosition(
  db: D1Database,
  eventId: number,
  position: number
): Promise<CandidateRow[]> {
  const { results } = await db
    .prepare(
      "SELECT position, value, supporter_count, trusted_count FROM passcode_candidates WHERE event_id = ? AND position = ? ORDER BY supporter_count DESC, value"
    )
    .bind(eventId, position)
    .all<{ position: number; value: string; supporter_count: number; trusted_count: number }>();
  return results.map((r) => ({
    position: r.position,
    value: r.value,
    supporterCount: r.supporter_count,
    trustedCount: r.trusted_count,
  }));
}

/** A single user's most recent report at a position, if any (regardless of trust status). */
export async function getOwnReport(
  db: D1Database,
  eventId: number,
  position: number,
  userId: number
): Promise<{ value: string } | null> {
  const row = await db
    .prepare(
      "SELECT value FROM passcode_reports WHERE event_id = ? AND position = ? AND user_id = ? ORDER BY created_at DESC LIMIT 1"
    )
    .bind(eventId, position, userId)
    .first<{ value: string }>();
  return row ? { value: row.value } : null;
}

/**
 * Distinct values reported at a position by users other than the given
 * one, excluding trolls. Used to tell a self-correction (no conflict,
 * whatever this user said before doesn't count) apart from a genuine
 * disagreement with someone else.
 */
export async function getOtherCandidateValues(
  db: D1Database,
  eventId: number,
  position: number,
  excludingUserId: number
): Promise<string[]> {
  const { results } = await db
    .prepare(
      `SELECT DISTINCT r.value AS value
       FROM passcode_reports r
       WHERE r.event_id = ? AND r.position = ? AND r.user_id != ?
         AND NOT EXISTS (
           SELECT 1 FROM event_trust t
           WHERE t.event_id = r.event_id AND t.user_id = r.user_id AND t.status = 'troll'
         )`
    )
    .bind(eventId, position, excludingUserId)
    .all<{ value: string }>();
  return results.map((r) => r.value);
}

/**
 * The positions each participant of an event has reported, by user id.
 * Can be limited to a single user.
 */
export async function getReportedPositions(
  db: D1Database,
  eventId: number,
  userId?: number
): Promise<Map<number, Set<number>>> {
  const query = "SELECT DISTINCT user_id, position FROM passcode_reports WHERE event_id = ?";
  const statement =
    userId === undefined ? db.prepare(query).bind(eventId) : db.prepare(`${query} AND user_id = ?`).bind(eventId, userId);
  const { results } = await statement.all<{ user_id: number; position: number }>();
  const byUser = new Map<number, Set<number>>();
  for (const row of results) {
    const positions = byUser.get(row.user_id) ?? new Set();
    byUser.set(row.user_id, positions.add(row.position));
  }
  return byUser;
}

/** Deletes every prior report a user made at a position (used when they take one back). */
export async function deleteOwnReports(
  db: D1Database,
  eventId: number,
  position: number,
  userId: number
): Promise<void> {
  await db
    .prepare("DELETE FROM passcode_reports WHERE event_id = ? AND position = ? AND user_id = ?")
    .bind(eventId, position, userId)
    .run();
}

/**
 * Records a user's report at a position, replacing any previous one of
 * theirs there. `isWord` also adds the value to the shared vocabulary.
 */
export async function replaceReport(
  db: D1Database,
  params: { eventId: number; position: number; value: string; userId: number; displayName: string; isWord: boolean }
): Promise<void> {
  const { eventId, position, value, userId, displayName, isWord } = params;
  // Explicitly one batch: the previous report must never be lost without
  // the new one being saved.
  await db.batch([
    db
      .prepare("DELETE FROM passcode_reports WHERE event_id = ? AND position = ? AND user_id = ?")
      .bind(eventId, position, userId),
    db
      .prepare(
        "INSERT INTO passcode_reports (event_id, position, value, user_id, display_name_snapshot) VALUES (?, ?, ?, ?, ?)"
      )
      .bind(eventId, position, value, userId, displayName),
    ...(isWord
      ? [
          db
            .prepare(
              `INSERT INTO known_words (word, first_used_in_event_id) VALUES (?, ?)
               ON CONFLICT (word) DO UPDATE SET use_count = use_count + 1`
            )
            .bind(value, eventId),
        ]
      : []),
  ]);
}

/** Distinct (non-troll) supporters of a specific position/value, most recent first. */
export async function getSupporters(
  db: D1Database,
  eventId: number,
  position: number,
  value: string
): Promise<{ userId: number; displayName: string }[]> {
  const { results } = await db
    .prepare(
      `SELECT r.user_id AS user_id, r.display_name_snapshot AS display_name
       FROM passcode_reports r
       WHERE r.event_id = ? AND r.position = ? AND r.value = ?
         AND NOT EXISTS (
           SELECT 1 FROM event_trust t
           WHERE t.event_id = r.event_id AND t.user_id = r.user_id AND t.status = 'troll'
         )
       GROUP BY r.user_id
       ORDER BY MAX(r.created_at) DESC`
    )
    .bind(eventId, position, value)
    .all<{ user_id: number; display_name: string }>();
  return results.map((r) => ({ userId: r.user_id, displayName: r.display_name }));
}

export interface ResolutionRow {
  position: number;
  value: string;
}

/** Every resolved position of an event. */
export async function getResolutions(db: D1Database, eventId: number): Promise<ResolutionRow[]> {
  const { results } = await db
    .prepare("SELECT position, value FROM passcode_resolutions WHERE event_id = ?")
    .bind(eventId)
    .all<ResolutionRow>();
  return results;
}

/** Sets (or overwrites) the canonical value for a position. */
export async function setResolution(
  db: D1Database,
  params: { eventId: number; position: number; value: string; resolvedBy: number }
): Promise<void> {
  await db
    .prepare(
      `INSERT INTO passcode_resolutions (event_id, position, value, resolved_by)
       VALUES (?, ?, ?, ?)
       ON CONFLICT (event_id, position) DO UPDATE SET
         value = excluded.value, resolved_by = excluded.resolved_by, resolved_at = datetime('now')`
    )
    .bind(params.eventId, params.position, params.value, params.resolvedBy)
    .run();
}

/** Clears a position's resolution, reopening it to its reported candidates. */
export async function clearResolution(db: D1Database, eventId: number, position: number): Promise<void> {
  await db
    .prepare("DELETE FROM passcode_resolutions WHERE event_id = ? AND position = ?")
    .bind(eventId, position)
    .run();
}

/** The trust status of every participant of an event who has one set. */
export async function getEventTrustMap(db: D1Database, eventId: number): Promise<Map<number, EventTrustStatus>> {
  const { results } = await db
    .prepare("SELECT user_id, status FROM event_trust WHERE event_id = ?")
    .bind(eventId)
    .all<{ user_id: number; status: string }>();
  return new Map(results.map((r) => [r.user_id, r.status as EventTrustStatus]));
}

/** One participant's trust status for an event, or null if neutral (no row). */
export async function getTrustStatus(db: D1Database, eventId: number, userId: number): Promise<EventTrustStatus | null> {
  const row = await db
    .prepare("SELECT status FROM event_trust WHERE event_id = ? AND user_id = ?")
    .bind(eventId, userId)
    .first<{ status: string }>();
  return row ? (row.status as EventTrustStatus) : null;
}

/** Sets (or overwrites) a participant's trust status for one event. */
export async function setTrust(
  db: D1Database,
  params: { eventId: number; userId: number; status: EventTrustStatus; setBy: number }
): Promise<void> {
  await db
    .prepare(
      `INSERT INTO event_trust (event_id, user_id, status, set_by)
       VALUES (?, ?, ?, ?)
       ON CONFLICT (event_id, user_id) DO UPDATE SET
         status = excluded.status, set_by = excluded.set_by, set_at = datetime('now')`
    )
    .bind(params.eventId, params.userId, params.status, params.setBy)
    .run();
}

/** Clears a participant's trust flag, back to neutral. */
export async function clearTrust(db: D1Database, eventId: number, userId: number): Promise<void> {
  await db.prepare("DELETE FROM event_trust WHERE event_id = ? AND user_id = ?").bind(eventId, userId).run();
}

/**
 * Every other participant of an event, with the trust status and
 * current report count `pickSuccessor` needs to choose who inherits the
 * administrator role on `/leave` (see domain/succession.ts).
 */
export async function getSuccessionCandidates(
  db: D1Database,
  eventId: number,
  excludingUserId: number
): Promise<SuccessionCandidate[]> {
  const { results } = await db
    .prepare(
      `SELECT p.user_id AS user_id, t.status AS status, COALESCE(r.cnt, 0) AS report_count
       FROM participants p
       LEFT JOIN event_trust t ON t.event_id = p.event_id AND t.user_id = p.user_id
       LEFT JOIN (
         SELECT user_id, COUNT(*) AS cnt FROM passcode_reports WHERE event_id = ? GROUP BY user_id
       ) r ON r.user_id = p.user_id
       WHERE p.event_id = ? AND p.user_id != ?`
    )
    .bind(eventId, eventId, excludingUserId)
    .all<{ user_id: number; status: string | null; report_count: number }>();
  return results.map((r) => ({
    userId: r.user_id,
    trustStatus: r.status as EventTrustStatus | null,
    reportCount: r.report_count,
  }));
}
