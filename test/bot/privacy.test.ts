import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import worker from "../../src/index.js";
import { getCandidates } from "../../src/db/passcode.js";
import { fakeImages } from "../sheet.js";
import { buttons, editsTo, FakeTelegram, messagesTo, startEvent, testUser } from "../telegram.js";

const anna = testUser(1001, "Anna");
const biel = testUser(1002, "Biel");
const carla = testUser(1003, "Carla");
const YES = "delete:confirm";

let telegram: FakeTelegram;
let event: { id: number; code: string };

/** Every row of every table that contains the user's id or username. */
async function traces(user: { id: number; username?: string }): Promise<string[]> {
  const { results: tables } = await env.DB.prepare(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%' AND name NOT LIKE 'd1_%'"
  ).all<{ name: string }>();
  expect(tables.length).toBeGreaterThan(12);
  const found: string[] = [];
  for (const { name } of tables) {
    const { results } = await env.DB.prepare(`SELECT * FROM ${name}`).all();
    for (const row of results) {
      const values = Object.values(row);
      if (values.includes(user.id) || values.some((v) => String(v).includes(user.username!))) {
        found.push(`${name} ${JSON.stringify(row)}`);
      }
    }
  }
  return found;
}

beforeEach(async () => {
  telegram = new FakeTelegram({ ...env, IMAGES: fakeImages(3).binding });
  event = await startEvent(telegram, anna, [biel, carla], "XXX");
});

/** What is left of someone while their block lasts: their id, and nothing else about them. */
const onlyBlock = (user: { id: number }) => [expect.stringMatching(new RegExp(`^deleted_users {"user_id":${user.id},"blocked_until":\\d+}$`))];

/** Moves the end of every block, in seconds from now, and runs the hourly clean-up. */
async function endBlocksIn(seconds: number): Promise<void> {
  await env.DB.prepare("UPDATE deleted_users SET blocked_until = unixepoch() + ?").bind(seconds).run();
  await worker.scheduled({} as ScheduledController, env);
}

describe("/delete", () => {
  it("asks first, and deletes nothing if cancelled", async () => {
    const before = await traces(biel);
    const calls = await telegram.send(biel, "/delete");
    expect(buttons(calls)).toEqual([YES, "delete:cancel"]);
    expect(messagesTo(calls, biel)[0]).toContain("24 hours");
    expect(editsTo(await telegram.tap(biel, "delete:cancel"), biel)[0]).toContain("nothing was deleted");
    expect((await traces(biel)).length).toBe(before.length);
  });

  it("leaves no trace of the user but their id, and not even that once the block ends", async () => {
    // Anna fills every table that can hold her id: an event left behind,
    // reports, trust flags, a resolution, photos, a claim against her and
    // one by her, and an event waiting to be confirmed.
    await telegram.sendFile(anna, { document: { file_id: "sheet", mime_type: "image/png", file_size: 5 } });
    await telegram.send(anna, "1 A");
    await telegram.send(anna, "/resolve 1 A");
    await telegram.send(anna, "/troll @biel");
    await env.DB.batch([
      env.DB.prepare("INSERT INTO admin_claims (event_id, notify_chat_id, notify_message_id) VALUES (?, ?, 1)").bind(event.id, anna.id),
      env.DB.prepare("INSERT INTO admin_claim_candidates (event_id, user_id) VALUES (?, ?)").bind(event.id, carla.id),
      env.DB.prepare("INSERT INTO participant_history (event_id, user_id, joined_at) VALUES (?, ?, '2026-01-01')").bind(event.id, anna.id),
    ]);
    await telegram.send(anna, "/newevent Another");
    const tables = new Set((await traces(anna)).map((t) => t.split(" ")[0]));
    expect([...tables].sort()).toEqual([
      "admin_claims", "event_trust", "events", "participant_history", "participants",
      "passcode_reports", "passcode_resolutions", "pending_newevents", "photo_uploads", "users",
    ]);

    await telegram.tap(anna, YES);
    expect(await traces(anna)).toEqual(onlyBlock(anna));
    // Nothing tells which anonymous user the block belongs to.
    const anonymous = await env.DB.prepare("SELECT created_at, username FROM users WHERE user_id < 0").all();
    expect(anonymous.results).toEqual([{ created_at: "1970-01-01 00:00:00", username: null }]);
    await endBlocksIn(0);
    expect(await traces(anna)).toEqual([]);
    expect(await traces(carla)).not.toEqual([]);
  });

  it("also removes a claim made by the user", async () => {
    await env.DB.batch([
      env.DB.prepare("INSERT INTO admin_claims (event_id, notify_chat_id, notify_message_id) VALUES (?, ?, 1)").bind(event.id, anna.id),
      env.DB.prepare("INSERT INTO admin_claim_candidates (event_id, user_id) VALUES (?, ?)").bind(event.id, biel.id),
    ]);
    await telegram.tap(biel, YES);
    expect(await traces(biel)).toEqual(onlyBlock(biel));
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM admin_claims").first("n")).toBe(1);
  });

  it("keeps the reported values and their support, without the name", async () => {
    for (const user of [anna, biel]) await telegram.send(user, "1 A");
    const [conflict] = buttons(await telegram.send(carla, "1 B"));
    const shown = await telegram.tap(carla, conflict!);
    expect(editsTo(shown, anna).at(-1)).toContain("@carla");
    const before = await getCandidates(env.DB, event.id);

    const calls = await telegram.tap(carla, YES);
    await telegram.tap(biel, YES);
    expect(await getCandidates(env.DB, event.id)).toEqual(before);
    const live = editsTo(calls, anna).at(-1);
    expect(live).toContain("👤");
    expect(live).not.toContain("carla");
  });

  it("keeps discarded contributions discarded", async () => {
    await telegram.send(biel, "1 A");
    await telegram.send(anna, "/troll @biel");
    await telegram.tap(biel, YES);
    expect(await getCandidates(env.DB, event.id)).toEqual([]);
  });

  it("hands over an event the user administers, or closes it if nobody is left", async () => {
    await telegram.send(biel, "1 A");
    const calls = await telegram.tap(anna, YES);
    expect(messagesTo(calls, biel)).toHaveLength(1);
    const state = () => env.DB.prepare("SELECT status, admin_user_id FROM events WHERE id = ?").bind(event.id).first();
    expect(await state()).toEqual({ status: "active", admin_user_id: biel.id });

    // The handover must not tell which anonymous user the block belongs to.
    const handover = await env.DB.prepare("SELECT set_at FROM event_trust WHERE user_id = ? AND set_by < 0").bind(biel.id).first("set_at");
    expect(handover).toBe("1970-01-01 00:00:00");

    await telegram.send(carla, "/leave");
    await telegram.tap(biel, YES);
    expect(await state()).toMatchObject({ status: "closed" });
  });

  it("blocks the user for 24 hours, whatever they send", async () => {
    await telegram.tap(biel, YES);
    const attempts = [
      () => telegram.send(biel, `/join ${event.code}`),
      () => telegram.send(biel, "/start"),
      () => telegram.send(biel, "/kick @carla"),
      () => telegram.send(biel, "/promote @carla"),
      () => telegram.send(biel, "1 A"),
      () => telegram.tap(biel, `join:${event.id}`),
      () => telegram.tap(biel, YES),
    ];
    for (const attempt of attempts) {
      const calls = await attempt();
      expect(messagesTo(calls, biel)).toEqual([expect.stringContaining("come back in 24 h")]);
      expect(calls.filter((c) => c.payload.chat_id !== biel.id && c.method !== "answerCallbackQuery")).toEqual([]);
    }
    expect(await traces(biel)).toEqual(onlyBlock(biel));

    await endBlocksIn(3601);
    expect(messagesTo(await telegram.send(biel, "/start"), biel)[0]).toContain("in 2 h");
  });

  it("lets the user start again as someone new once the block ends", async () => {
    await telegram.tap(biel, YES);
    // Expired but not cleaned up yet.
    await env.DB.prepare("UPDATE deleted_users SET blocked_until = unixepoch()").run();
    expect(messagesTo(await telegram.send(biel, "/events"), biel)[0]).toContain("haven't participated");
    await telegram.send(biel, `/join ${event.code}`);
    await endBlocksIn(0);
    expect(await traces(biel)).toHaveLength(2);
  });
});

it("/privacy links to the page in the user's language", async () => {
  await telegram.send(biel, "/language ca");
  expect(messagesTo(await telegram.send(biel, "/privacy"), biel)[0]).toMatch(/https:\/\/\S+\/privacy\?lang=ca$/);
});
