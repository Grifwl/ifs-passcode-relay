import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { getCandidates } from "../../src/db/passcode.js";
import { buttons, editsTo, FakeTelegram, messagesTo, startEvent, testUser } from "../telegram.js";

const anna = testUser(1, "Anna");
const biel = testUser(2, "Biel", "ca");
const carla = testUser(3, "Carla");

let telegram: FakeTelegram;
let eventId: number;

beforeEach(async () => {
  telegram = new FakeTelegram();
  eventId = (await startEvent(telegram, anna, [biel, carla])).id;
});

/** The event's live candidates as "position:value" strings. */
const candidates = async () => (await getCandidates(env.DB, eventId)).map((c) => `${c.position}:${c.value}`);

describe("reporting a value", () => {
  it("records it and updates everyone's status message in their own language", async () => {
    const calls = await telegram.send(biel, "1 a");
    expect(await candidates()).toEqual(["1:A"]);
    for (const user of [anna, biel, carla]) {
      expect(editsTo(calls, user)).toHaveLength(1);
      expect(editsTo(calls, user)[0]).toContain("<code>A__</code>");
    }
    expect(editsTo(calls, anna)[0]).toContain("1/3 known");
    expect(editsTo(calls, biel)[0]).not.toContain("known");
  });

  it("does nothing when the same value is repeated", async () => {
    await telegram.send(biel, "1 A");
    const calls = await telegram.send(biel, "/submit 1 a");
    expect(calls.map((c) => c.method)).toEqual(["sendMessage"]);
    expect(await candidates()).toEqual(["1:A"]);
  });

  it("replaces the user's own value and names the previous one", async () => {
    await telegram.send(anna, "1 A");
    const calls = await telegram.send(anna, "1 B");
    expect(await candidates()).toEqual(["1:B"]);
    expect(messagesTo(calls, anna)[0]).toContain('"B" (it was "A")');
  });

  it("removes the user's own value when only the position is sent", async () => {
    await telegram.send(anna, "1 A");
    await telegram.send(biel, "1 A");
    expect(messagesTo(await telegram.send(anna, "1"), anna)[0]).toContain('"A"');
    expect(await getCandidates(env.DB, eventId)).toMatchObject([{ value: "A", supporterCount: 1 }]);
    expect(messagesTo(await telegram.send(anna, "1"), anna)[0]).toContain("hadn't reported");
  });

  it("asks before recording a value that contradicts someone else", async () => {
    await telegram.send(anna, "1 A");
    const [confirm, cancel] = buttons(await telegram.send(carla, "1 B"));
    expect(await candidates()).toEqual(["1:A"]);
    await telegram.tap(carla, cancel!);
    expect(await candidates()).toEqual(["1:A"]);
    await telegram.tap(carla, confirm!);
    expect(await candidates()).toEqual(["1:A", "1:B"]);
  });

  it("asks before recording a value of the wrong type", async () => {
    const [confirm] = buttons(await telegram.send(anna, "1 7"));
    expect(await candidates()).toEqual([]);
    await telegram.tap(anna, confirm!);
    expect(await candidates()).toEqual(["1:7"]);
  });

  it.each(["0 A", "4 A", "1 @", "hello"])("rejects %j", async (text) => {
    await telegram.send(anna, text);
    expect(await candidates()).toEqual([]);
  });

  it("rejects reports from someone who is not in an event", async () => {
    const calls = await telegram.send(testUser(9, "Zoe"), "1 A");
    expect(calls).toHaveLength(1);
    expect(await candidates()).toEqual([]);
  });

  // Known defect: a report at a resolved position is added without
  // removing the user's previous one, so after /unresolve the same person
  // supports two values. Remove `.fails` once that is fixed.
  it.fails("keeps one value per user when correcting a resolved position", async () => {
    await telegram.send(carla, "1 A");
    await telegram.send(anna, "/resolve 1 A");
    await telegram.send(carla, "1 B");
    await telegram.send(anna, "/unresolve 1");
    expect(await candidates()).toEqual(["1:B"]);
  });
});

describe("live status", () => {
  it("moves the live message when /status is used", async () => {
    await telegram.send(biel, "/status");
    const row = await env.DB.prepare("SELECT status_message_id AS id FROM participants WHERE user_id = 2").first<{ id: number }>();
    const calls = await telegram.send(anna, "1 A");
    const edit = calls.find((c) => c.method === "editMessageText" && c.payload.chat_id === biel.id);
    expect(edit!.payload.message_id).toBe(row!.id);
  });

  it("silences a troll and catches them up on /untrust", async () => {
    await telegram.send(anna, "/troll @biel");
    expect(editsTo(await telegram.send(anna, "1 A"), biel)).toEqual([]);
    const calls = await telegram.send(anna, "/untrust @biel");
    expect(editsTo(calls, biel)[0]).toContain("<code>A__</code>");
  });
});
