import { env } from "cloudflare:test";
import { describe, expect, it, vi } from "vitest";
import { batchingDatabase } from "../../src/db/batching.js";

const addDay = (db: D1Database, day: string) => db.prepare("INSERT INTO daily_usage (day) VALUES (?)").bind(day);
const countDays = (db: D1Database) => db.prepare("SELECT COUNT(*) AS n FROM daily_usage").first<number>("n");

describe("batchingDatabase", () => {
  it("sends simultaneous statements as one batch, in order, each with its own result", async () => {
    const batch = vi.fn(env.DB.batch.bind(env.DB));
    const db = batchingDatabase({ prepare: env.DB.prepare.bind(env.DB), batch } as unknown as D1Database);
    const results = await Promise.all([countDays(db), addDay(db, "A").run(), countDays(db)]);
    expect([results[0], results[1].meta.changes, results[2]]).toEqual([0, 1, 1]);
    expect(batch).toHaveBeenCalledTimes(1);
  });

  it("runs statements that wait for each other separately", async () => {
    const db = batchingDatabase(env.DB);
    await addDay(db, "A").run();
    expect(await countDays(db)).toBe(1);
    expect(await db.prepare("SELECT * FROM daily_usage WHERE day = ?").bind("B").first()).toBeNull();
  });

  it("rejects every statement of a failed batch and keeps none of its changes", async () => {
    const db = batchingDatabase(env.DB);
    const results = await Promise.allSettled([addDay(db, "A").run(), addDay(db, "A").run()]);
    for (const r of results) expect(r).toMatchObject({ status: "rejected", reason: { message: expect.stringContaining("UNIQUE") } });
    expect(await countDays(db)).toBe(0);
  });

  it("supports explicit batches", async () => {
    const db = batchingDatabase(env.DB);
    await db.batch([addDay(db, "A"), addDay(db, "B")]);
    expect(await countDays(db)).toBe(2);
  });
});
