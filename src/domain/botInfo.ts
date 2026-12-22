import type { UserFromGetMe } from "grammy/types";

/**
 * The bot's public Telegram identity. Shared by the landing page and any
 * user-facing message that needs to link back to the bot (e.g. the
 * `/sharetext` invite message), so the handle and URL are defined once
 * instead of being duplicated as string literals across the codebase.
 */
export const BOT_USERNAME = "@ifs_relay_bot";
export const BOT_URL = "https://t.me/ifs_relay_bot";

/** Where the landing and privacy pages are served, for messages that link to them. */
export const SITE_URL = "https://ifspasscoderelay.grifwl.blue";

/**
 * The bot's own account, as Telegram's `getMe` would describe it. A bot
 * token always starts with the bot's user id.
 *
 * A new Bot is built for every webhook request, and grammY calls `getMe`
 * for each one that isn't given this, even before checking the secret
 * token. Only the id and username matter here: grammY uses them to
 * recognize commands addressed to this bot.
 */
export function botInfoFromToken(token: string): UserFromGetMe {
  return {
    id: Number(token.split(":")[0]),
    is_bot: true,
    first_name: BOT_USERNAME.slice(1),
    username: BOT_USERNAME.slice(1),
    can_join_groups: true,
    can_read_all_group_messages: false,
    supports_inline_queries: false,
    can_connect_to_business: false,
    has_main_web_app: false,
  } as UserFromGetMe;
}
