import { env } from "cloudflare:test";
import type { Bot } from "grammy";
import type { Update } from "grammy/types";
import { createBot } from "../src/bot.js";
import type { Env } from "../src/env.js";

/** A Telegram account taking part in a test. Its private chat id equals its user id. */
export interface TestUser {
  id: number;
  first_name: string;
  is_bot: false;
  username?: string;
  language_code?: string;
}

/** One request the bot made to the Telegram API. */
export interface ApiCall {
  method: string;
  payload: Record<string, any>;
}

/** Builds a test account; the username is the lowercased name. */
export function testUser(id: number, name: string, language = "en"): TestUser {
  return { id, first_name: name, is_bot: false, username: name.toLowerCase(), language_code: language };
}

/**
 * Drives the real bot with fake updates and records what it sends back.
 *
 * Updates run through `createBot`, so routing, middleware, handlers and D1
 * are all the production code; only the Telegram API is replaced, by a
 * grammY transformer that answers every request locally.
 */
export class FakeTelegram {
  /** Every API request made so far, oldest first. */
  calls: ApiCall[] = [];
  /** Users who blocked the bot: Telegram rejects anything sent to them. */
  readonly blockedBy = new Set<number>();
  private readonly bot: Bot;
  private nextUpdateId = 1;
  private nextMessageId = 1000;
  private nextFileId = 1;

  constructor(workerEnv: Env = env) {
    this.bot = createBot(workerEnv);
    this.bot.api.config.use(async (_prev, method, payload) => {
      this.calls.push({ method, payload: payload as Record<string, any> });
      if (this.blockedBy.has((payload as { chat_id?: number }).chat_id ?? 0)) {
        return { ok: false, error_code: 403, description: "Forbidden: bot was blocked by the user" };
      }
      return { ok: true, result: this.respond(method, payload as Record<string, any>) } as any;
    });
  }

  /** What Telegram would answer to a successful request. Uploaded photos get the ids "file-1", "file-2"... */
  private respond(method: string, payload: Record<string, any>): unknown {
    const photo = () => ({
      message_id: this.nextMessageId++,
      photo: [{ file_id: "thumbnail" }, { file_id: `file-${this.nextFileId++}` }],
    });
    if (method === "sendMessage" || method === "sendDocument") return { message_id: this.nextMessageId++ };
    if (method === "sendPhoto") return photo();
    if (method === "sendMediaGroup") return payload.media.map(photo);
    if (method === "getFile") return { file_id: payload.file_id, file_path: payload.file_id };
    return true;
  }

  /** Sends an image or any other file, and returns the API requests it caused. */
  async sendFile(from: TestUser, file: ({ photo: object[] } | { document: object }) & { caption?: string; caption_entities?: object[]; forward_origin?: object }): Promise<ApiCall[]> {
    return this.dispatch({
      update_id: this.nextUpdateId++,
      message: {
        message_id: this.nextMessageId++,
        date: 0,
        chat: { id: from.id, type: "private", first_name: from.first_name },
        from,
        ...file,
      },
    } as Update);
  }

  /** Sends a text message or command, and returns the API requests it caused. */
  async send(from: TestUser, text: string): Promise<ApiCall[]> {
    const command = /^\/\w+/.exec(text)?.[0];
    return this.dispatch({
      update_id: this.nextUpdateId++,
      message: {
        message_id: this.nextMessageId++,
        date: 0,
        chat: { id: from.id, type: "private", first_name: from.first_name },
        from,
        text,
        ...(command ? { entities: [{ type: "bot_command", offset: 0, length: command.length }] } : {}),
      },
    } as Update);
  }

  /** Taps an inline button by its callback data, and returns the API requests it caused. */
  async tap(from: TestUser, data: string): Promise<ApiCall[]> {
    return this.dispatch({
      update_id: this.nextUpdateId++,
      callback_query: {
        id: "1",
        chat_instance: "1",
        from,
        data,
        message: {
          message_id: this.nextMessageId++,
          date: 0,
          chat: { id: from.id, type: "private", first_name: from.first_name },
          text: "button message",
        },
      },
    } as Update);
  }

  private async dispatch(update: Update): Promise<ApiCall[]> {
    const before = this.calls.length;
    await this.bot.handleUpdate(update);
    return this.calls.slice(before);
  }
}

/** The text of every new message sent to a user among the given requests. */
export function messagesTo(calls: ApiCall[], user: TestUser): string[] {
  return calls.filter((c) => c.method === "sendMessage" && c.payload.chat_id === user.id).map((c) => c.payload.text);
}

/** The text of every message edit in a user's chat among the given requests. */
export function editsTo(calls: ApiCall[], user: TestUser): string[] {
  return calls.filter((c) => c.method === "editMessageText" && c.payload.chat_id === user.id).map((c) => c.payload.text);
}

/** The file ids of every photo sent to a user among the given requests. */
export function photosTo(calls: ApiCall[], user: TestUser): string[] {
  return calls.filter((c) => c.method === "sendPhoto" && c.payload.chat_id === user.id).map((c) => c.payload.photo);
}

/** The callback data of every inline button attached to the given requests. */
export function buttons(calls: ApiCall[]): string[] {
  return calls.flatMap((c) =>
    ((c.payload.reply_markup?.inline_keyboard ?? []) as { callback_data: string }[][]).flat().map((b) => b.callback_data)
  );
}

/** Creates an event as `admin`, joins `others` to it, and returns its id and join code. */
export async function startEvent(
  telegram: FakeTelegram,
  admin: TestUser,
  others: TestUser[] = [],
  pattern = "X9*"
): Promise<{ id: number; code: string }> {
  await telegram.send(admin, `/newevent Test event | ${pattern}`);
  const event = await env.DB.prepare("SELECT id, code FROM events ORDER BY id DESC LIMIT 1").first<{
    id: number;
    code: string;
  }>();
  for (const user of others) await telegram.send(user, `/join ${event!.code}`);
  return event!;
}
