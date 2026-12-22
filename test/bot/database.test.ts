import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { countingDatabase } from "../../src/db/usage.js";
import type { DatabaseUsage } from "../../src/domain/usage.js";
import { editsTo, FakeTelegram, messagesTo, startEvent, testUser } from "../telegram.js";

const anna = testUser(1, "Anna");

describe("rows read by a report", () => {
  /** Rows read by one report in an event with this many participants and 10 earlier reports. */
  async function rowsReadWith(participants: number): Promise<number> {
    const usage: DatabaseUsage = { rowsRead: 0, rowsWritten: 0 };
    const telegram = new FakeTelegram({ ...env, DB: countingDatabase(env.DB, usage) });
    const base = participants * 100;
    const users = Array.from({ length: participants }, (_, i) => testUser(base + i, `User${base + i}`));
    await startEvent(telegram, users[0]!, users.slice(1), "XXXXXXXXXXX");
    for (let position = 1; position <= 10; position++) await telegram.send(users[0]!, `${position} A`);
    usage.rowsRead = 0;
    const calls = await telegram.send(users[0]!, "11 A");
    for (const user of users) expect(editsTo(calls, user)).toHaveLength(1);
    return usage.rowsRead;
  }

  // Each extra participant may only cost their own rows (participant and
  // user), never another read of the event's reports.
  it("does not re-read the event for every participant", async () => {
    const few = await rowsReadWith(2);
    const many = await rowsReadWith(12);
    expect((many - few) / 10).toBeLessThanOrEqual(3);
  });
});

describe("requests to the database", () => {
  /** Counts the requests made to D1, however many statements each carries. */
  function tripCounter(): { db: D1Database; trips: () => number } {
    let trips = 0;
    const wrap = (inner: D1PreparedStatement): any => ({
      inner,
      bind: (...values: unknown[]) => wrap(inner.bind(...values)),
      all: () => (trips++, inner.all()),
    });
    const db = {
      prepare: (sql: string) => wrap(env.DB.prepare(sql)),
      batch: (statements: any[]) => (trips++, env.DB.batch(statements.map((s) => s.inner))),
    } as unknown as D1Database;
    return { db, trips: () => trips };
  }

  // Each request costs CPU time, which the free plan limits per update.
  it("stay few for a report, however many participants there are", async () => {
    const counter = tripCounter();
    const telegram = new FakeTelegram({ ...env, DB: counter.db });
    await startEvent(telegram, anna, [testUser(2, "Biel"), testUser(3, "Carla"), testUser(4, "Dan")], "XXX");
    const before = counter.trips();
    await telegram.send(anna, "1 A");
    expect(counter.trips() - before).toBeLessThanOrEqual(5);
  });
});

describe("when the database fails", () => {
  it("tells the sender, in their own language, that it did not work", async () => {
    const telegram = new FakeTelegram();
    const biel = testUser(2, "Biel", "ca");
    await startEvent(telegram, anna, [biel]);
    await env.DB.prepare("DROP VIEW passcode_candidates").run();
    await env.DB.prepare("DROP TABLE passcode_reports").run();
    const before = telegram.calls.length;
    await expect(telegram.send(biel, "1 A")).rejects.toThrow();
    expect(messagesTo(telegram.calls.slice(before), biel)).toEqual(["S'ha produït un error. Torna-ho a provar."]);
  });
});
