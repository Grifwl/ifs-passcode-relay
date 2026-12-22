import { env } from "cloudflare:test";
import { Api } from "grammy";
import { beforeEach, describe, expect, it } from "vitest";
import { countingDatabase } from "../src/db/usage.js";
import { getOrCreateUser } from "../src/db/users.js";
import { shouldAlertUsage, usagePercentages, type DatabaseUsage } from "../src/domain/usage.js";
import { recordUsage } from "../src/services/usage.js";

describe("usage limits", () => {
  it("alerts at half of either daily limit", () => {
    expect(shouldAlertUsage({ rowsRead: 2_499_999, rowsWritten: 49_999 })).toBe(false);
    expect(shouldAlertUsage({ rowsRead: 2_500_000, rowsWritten: 0 })).toBe(true);
    expect(shouldAlertUsage({ rowsRead: 0, rowsWritten: 50_000 })).toBe(true);
    expect(usagePercentages({ rowsRead: 3_000_000, rowsWritten: 1_999 })).toEqual({ reads: 60, writes: 1 });
  });
});

describe("countingDatabase", () => {
  it("counts every kind of query and returns the same results", async () => {
    const usage: DatabaseUsage = { rowsRead: 0, rowsWritten: 0 };
    const db = countingDatabase(env.DB, usage);
    await db.prepare("INSERT INTO users (user_id, language) VALUES (?, 'ca')").bind(1).run();
    expect(usage.rowsWritten).toBeGreaterThan(0);
    usage.rowsRead = 0;

    const select = db.prepare("SELECT user_id, language FROM users WHERE user_id = ?");
    const reads: number[] = [];
    expect(await select.bind(1).first()).toEqual({ user_id: 1, language: "ca" });
    reads.push(usage.rowsRead);
    expect(await select.bind(1).first("language")).toBe("ca");
    reads.push(usage.rowsRead);
    expect((await select.bind(1).all()).results).toHaveLength(1);
    reads.push(usage.rowsRead);
    expect((await db.batch([select.bind(1), select.bind(1)])).map((r) => r.results.length)).toEqual([1, 1]);
    reads.push(usage.rowsRead);
    expect(reads).toEqual([1, 2, 3, 5]);
    expect(await select.bind(9).first()).toBeNull();
  });
});

describe("recordUsage", () => {
  let sent: { chat_id: string; text: string }[];
  let api: Api;

  beforeEach(() => {
    sent = [];
    api = new Api("1:test-token");
    api.config.use(async (_prev, _method, payload) => {
      sent.push(payload as any);
      return { ok: true, result: { message_id: 1 } } as any;
    });
  });

  it("adds up the day's requests and alerts the operator only once", async () => {
    await getOrCreateUser(env.DB, 7, "ca", "operator");
    const operatorEnv = { ...env, OPERATOR_CHAT_ID: "7" };
    await recordUsage(operatorEnv, { rowsRead: 2_000_000, rowsWritten: 10 }, api);
    expect(sent).toEqual([]);
    await recordUsage(operatorEnv, { rowsRead: 600_000, rowsWritten: 10 }, api);
    await recordUsage(operatorEnv, { rowsRead: 600_000, rowsWritten: 10 }, api);
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({ chat_id: "7", text: expect.stringContaining("ha gastat el 52%") });
  });

  it("only records the usage when no operator is configured", async () => {
    await recordUsage(env, { rowsRead: 4_000_000, rowsWritten: 0 }, api);
    expect(sent).toEqual([]);
    expect(await env.DB.prepare("SELECT rows_read FROM daily_usage").first("rows_read")).toBe(4_000_001);
  });
});
