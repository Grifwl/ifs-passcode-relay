import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { createEvent, getEventByCode, listEventsParticipatedIn } from "../../src/db/events.js";
import { getParticipant, joinEvent, removeParticipant, setStatusMessageId } from "../../src/db/participants.js";
import {
  clearTrust,
  getCandidates,
  getOtherCandidateValues,
  getSuccessionCandidates,
  getSupporters,
  replaceReport,
  setTrust,
} from "../../src/db/passcode.js";
import { getOrCreateUser, getUserByUsername } from "../../src/db/users.js";
import type { IfsEvent } from "../../src/domain/types.js";

const db = env.DB;
let event: IfsEvent;

beforeEach(async () => {
  for (const [id, name] of [[1, "Anna"], [2, "Biel"], [3, "Carla"]] as const) {
    await getOrCreateUser(db, id, "ca", name);
  }
  event = await createEvent(db, { name: "Test", pattern: "X9*", adminUserId: 1 });
});

/** Records a report by the given user in the test event. */
const report = (userId: number, position: number, value: string) =>
  replaceReport(db, { eventId: event.id, position, value, userId, displayName: `user${userId}`, isWord: false });

describe("passcode candidates", () => {
  it("counts each supporter once and how many are trusted", async () => {
    await report(1, 1, "A");
    await report(1, 1, "A");
    await report(2, 1, "A");
    await report(3, 1, "B");
    await setTrust(db, { eventId: event.id, userId: 2, status: "trusted", setBy: 1 });
    expect(await getCandidates(db, event.id)).toEqual([
      { position: 1, value: "A", supporterCount: 2, trustedCount: 1 },
      { position: 1, value: "B", supporterCount: 1, trustedCount: 0 },
    ]);
  });

  it("leaves a troll's reports out until the flag is cleared", async () => {
    await report(2, 1, "A");
    await setTrust(db, { eventId: event.id, userId: 2, status: "troll", setBy: 1 });
    expect(await getCandidates(db, event.id)).toEqual([]);
    expect(await getSupporters(db, event.id, 1, "A")).toEqual([]);
    expect(await getOtherCandidateValues(db, event.id, 1, 1)).toEqual([]);
    await clearTrust(db, event.id, 2);
    expect(await getCandidates(db, event.id)).toHaveLength(1);
  });

  it("keeps events apart, including their trust flags", async () => {
    const other = await createEvent(db, { name: "Test", pattern: "X9*", adminUserId: 1 });
    await setTrust(db, { eventId: other.id, userId: 2, status: "troll", setBy: 1 });
    await report(2, 1, "A");
    expect(await getCandidates(db, event.id)).toHaveLength(1);
    expect(await getCandidates(db, other.id)).toEqual([]);
  });
});

describe("participation", () => {
  it("archives the previous event when joining another one", async () => {
    const other = await createEvent(db, { name: "Other", pattern: "X", adminUserId: 1 });
    await joinEvent(db, { userId: 2, eventId: event.id, chatId: 2 });
    await setStatusMessageId(db, 2, 77);
    await joinEvent(db, { userId: 2, eventId: other.id, chatId: 2 });
    expect(await getParticipant(db, 2)).toMatchObject({ eventId: other.id, statusMessageId: null });
    const entries = await listEventsParticipatedIn(db, 2);
    expect(entries.map((e) => [e.event.id, e.isCurrent])).toEqual([[other.id, true], [event.id, false]]);
  });

  it("keeps a removed participant's history", async () => {
    await joinEvent(db, { userId: 2, eventId: event.id, chatId: 2 });
    await removeParticipant(db, 2);
    expect(await getParticipant(db, 2)).toBeNull();
    expect(await listEventsParticipatedIn(db, 2)).toHaveLength(1);
  });

  it("lists succession candidates with their trust and report count", async () => {
    for (const userId of [1, 2, 3]) await joinEvent(db, { userId, eventId: event.id, chatId: userId });
    await report(2, 1, "A");
    await report(2, 2, "7");
    await setTrust(db, { eventId: event.id, userId: 3, status: "trusted", setBy: 1 });
    const candidates = await getSuccessionCandidates(db, event.id, 1);
    expect(candidates.sort((a, b) => a.userId - b.userId)).toEqual([
      { userId: 2, trustStatus: null, reportCount: 2 },
      { userId: 3, trustStatus: "trusted", reportCount: 0 },
    ]);
  });
});

describe("lookups", () => {
  it("finds events and users regardless of case", async () => {
    expect((await getEventByCode(db, event.code.toLowerCase()))?.id).toBe(event.id);
    expect((await getUserByUsername(db, "@ANNA"))?.userId).toBe(1);
  });

  it("keeps the stored language but refreshes the username", async () => {
    expect(await getOrCreateUser(db, 1, "de", "Anna2")).toMatchObject({ language: "ca", username: "Anna2" });
  });

  it("counts repeated uses of a known word", async () => {
    for (const userId of [1, 2]) {
      await replaceReport(db, { eventId: event.id, position: 6, value: "GLYPH", userId, displayName: "x", isWord: true });
    }
    expect(await db.prepare("SELECT word, use_count FROM known_words").all()).toMatchObject({
      results: [{ word: "GLYPH", use_count: 2 }],
    });
  });
});
