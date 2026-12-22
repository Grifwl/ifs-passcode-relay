import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { getEventById } from "../../src/db/events.js";
import { getParticipant } from "../../src/db/participants.js";
import { getResolutions, getTrustStatus } from "../../src/db/passcode.js";
import { buttons, FakeTelegram, messagesTo, startEvent, testUser } from "../telegram.js";

const anna = testUser(1, "Anna");
const biel = testUser(2, "Biel");
const carla = testUser(3, "Carla");

let telegram: FakeTelegram;
let event: { id: number; code: string };

beforeEach(async () => {
  telegram = new FakeTelegram();
  event = await startEvent(telegram, anna, [biel, carla]);
});

/** The test event as currently stored. */
const stored = () => getEventById(env.DB, event.id);

/** Makes positions 1 and 2 disagree and fills in position 3. */
async function reportConflicts(): Promise<void> {
  await telegram.send(anna, "1 A");
  await telegram.send(anna, "2 1");
  await telegram.send(anna, "3 GLYPH");
  await telegram.tap(biel, `submit:confirm:${event.id}:1:B`);
  await telegram.tap(biel, `submit:confirm:${event.id}:2:2`);
}

describe("creating and joining", () => {
  it("joins the creator as a trusted administrator", async () => {
    expect((await stored())!.adminUserId).toBe(anna.id);
    expect(await getTrustStatus(env.DB, event.id, anna.id)).toBe("trusted");
    expect((await getParticipant(env.DB, anna.id))!.eventId).toBe(event.id);
  });

  it("creates nothing until leaving an active event is confirmed", async () => {
    const [confirm] = buttons(await telegram.send(biel, "/newevent Second"));
    const count = () => env.DB.prepare("SELECT COUNT(*) AS n FROM events").first("n");
    expect(await count()).toBe(1);
    await telegram.tap(biel, confirm!);
    expect(await count()).toBe(2);
  });

  it("asks before switching events, then hands over the event left behind", async () => {
    const zoe = testUser(9, "Zoe");
    const other = await startEvent(telegram, zoe);
    const [confirm] = buttons(await telegram.send(anna, `/join ${other.code}`));
    expect((await getParticipant(env.DB, anna.id))!.eventId).toBe(event.id);
    await telegram.tap(anna, confirm!);
    expect((await getParticipant(env.DB, anna.id))!.eventId).toBe(other.id);
    expect([biel.id, carla.id]).toContain((await stored())!.adminUserId);
  });
});

describe("resolving", () => {
  it.each(["/resolve 1 A", "/unresolve 1", "/verify A", "/trust @carla", "/troll @carla", "/kick @carla", "/promote @carla"])(
    "refuses %s from a participant",
    async (command) => {
      const calls = await telegram.send(biel, command);
      expect(calls).toHaveLength(1);
      expect(messagesTo(calls, biel)[0]).toContain("Only the event's administrator");
      expect(await getResolutions(env.DB, event.id)).toEqual([]);
      expect(await getParticipant(env.DB, carla.id)).not.toBeNull();
    }
  );

  it("resolves by value, by reporter, and reopens", async () => {
    await reportConflicts();
    await telegram.send(anna, "/resolve 1 a");
    await telegram.send(anna, "/resolve 2 @biel");
    expect(await getResolutions(env.DB, event.id)).toEqual([
      { position: 1, value: "A" },
      { position: 2, value: "2" },
    ]);
    await telegram.send(anna, "/unresolve 1");
    expect(await getResolutions(env.DB, event.id)).toHaveLength(1);
  });

  it("walks through every conflict without closing the event", async () => {
    await reportConflicts();
    let step = await telegram.send(anna, "/resolve");
    expect(buttons(step)[0]).toMatch(/^resolveall:\d+:1:/);
    step = await telegram.tap(anna, buttons(step)[0]!);
    expect(buttons(step)[0]).toMatch(/^resolveall:\d+:2:/);
    step = await telegram.tap(anna, buttons(step)[0]!);
    expect(buttons(step)).toEqual([]);
    expect((await stored())!.status).toBe("active");
  });

  it("ignores a resolve button tapped by someone else", async () => {
    await telegram.tap(biel, `resolve:${event.id}:1:A`);
    expect(await getResolutions(env.DB, event.id)).toEqual([]);
  });
});

describe("/verify", () => {
  it("resolves every position, closes the event and tells everyone except trolls", async () => {
    await reportConflicts();
    await telegram.send(anna, "/troll @carla");
    const calls = await telegram.send(anna, "/verify b2glyph");
    expect(await stored()).toMatchObject({ status: "closed", closedReason: "completed" });
    expect(await getResolutions(env.DB, event.id)).toHaveLength(3);
    expect(messagesTo(calls, biel)).toEqual([expect.stringContaining("<code>B2GLYPH</code>")]);
    expect(messagesTo(calls, carla)).toEqual([]);
  });

  it("reaches everyone else when a participant has blocked the bot", async () => {
    await reportConflicts();
    telegram.blockedBy.add(biel.id);
    const calls = await telegram.send(anna, "/verify A1GLYPH");
    expect(messagesTo(calls, carla)).toEqual([expect.stringContaining("<code>A1GLYPH</code>")]);
    expect(messagesTo(calls, anna).at(-1)).toContain("Event closed");
  });

  it("changes nothing when the passcode does not match", async () => {
    await reportConflicts();
    await telegram.send(anna, "/verify C1GLYPH");
    expect((await stored())!.status).toBe("active");
    expect(await getResolutions(env.DB, event.id)).toEqual([]);
  });

  it("does not reopen a completed event", async () => {
    await reportConflicts();
    await telegram.send(anna, "/verify A1GLYPH");
    await telegram.send(testUser(9, "Zoe"), `/join ${event.code}`);
    expect((await stored())!.status).toBe("closed");
    expect(await getParticipant(env.DB, 9)).toBeNull();
  });
});

describe("changing administrator", () => {
  it("hands the role over with /promote", async () => {
    const calls = await telegram.send(anna, "/promote @biel");
    expect((await stored())!.adminUserId).toBe(biel.id);
    expect(await getTrustStatus(env.DB, event.id, biel.id)).toBe("trusted");
    expect(messagesTo(calls, biel)).toHaveLength(1);
  });

  it("picks a trusted successor when the administrator leaves", async () => {
    await telegram.send(biel, "1 A");
    await telegram.send(anna, "/trust @carla");
    await telegram.send(anna, "/leave");
    expect((await stored())!.adminUserId).toBe(carla.id);
    expect(await getParticipant(env.DB, anna.id)).toBeNull();
  });

  it("abandons an event with no eligible successor, and lets the next join revive it", async () => {
    await telegram.send(anna, "/kick @carla");
    await telegram.send(anna, "/troll @biel");
    await telegram.send(anna, "/leave");
    expect(await stored()).toMatchObject({ status: "closed", closedReason: "abandoned" });
    await telegram.send(carla, `/join ${event.code}`);
    expect(await stored()).toMatchObject({ status: "active", closedReason: null, adminUserId: carla.id });
  });
});

describe("/claim", () => {
  /** Moves a stored timestamp into the past. */
  const age = (table: string, column: string, minutes: number) =>
    env.DB.prepare(`UPDATE ${table} SET ${column} = datetime('now', ?)`).bind(`-${minutes} minutes`).run();

  it("is refused while the administrator is active", async () => {
    expect(buttons(await telegram.send(biel, "/claim"))).toEqual([]);
    expect((await stored())!.adminUserId).toBe(anna.id);
  });

  it("lets the administrator keep the role or hand it over", async () => {
    await age("participants", "last_active_at", 31);
    const [keep] = buttons(await telegram.send(biel, "/claim"));
    await telegram.tap(anna, keep!);
    expect((await stored())!.adminUserId).toBe(anna.id);

    await age("participants", "last_active_at", 31);
    const [, accept] = buttons(await telegram.send(biel, "/claim"));
    await telegram.tap(anna, accept!);
    expect((await stored())!.adminUserId).toBe(biel.id);
  });

  it("resolves in favor of the claimants once the wait is over", async () => {
    await age("participants", "last_active_at", 31);
    await telegram.send(biel, "/claim");
    await age("admin_claims", "initiated_at", 6);
    await telegram.send(carla, "/claim");
    expect((await stored())!.adminUserId).toBe(biel.id);
  });
});
