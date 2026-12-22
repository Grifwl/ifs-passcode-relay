import { InlineKeyboard, type Context } from "grammy";
import { getCurrentEvent } from "../db/events.js";
import { deleteUserData } from "../db/privacy.js";
import { SITE_URL } from "../domain/botInfo.js";
import type { Env } from "../env.js";
import { t } from "../i18n/index.js";
import { broadcastPasscodeUpdate } from "../services/broadcast.js";
import { runSuccession } from "../services/succession.js";
import { ensureUser } from "../session.js";

const CALLBACK_CONFIRM = "delete:confirm";
const CALLBACK_CANCEL = "delete:cancel";

/** `/privacy`: links to the privacy page in the user's language. */
export async function handlePrivacy(ctx: Context, env: Env): Promise<void> {
  const user = await ensureUser(env.DB, ctx.from!.id, ctx.from!.language_code, ctx.from!.username);
  await ctx.reply(t(user.language, "privacy.link", { url: `${SITE_URL}/privacy?lang=${user.language}` }));
}

/** `/delete`: explains what deleting one's data does and asks to confirm it, since it can't be undone. */
export async function handleDelete(ctx: Context, env: Env): Promise<void> {
  const user = await ensureUser(env.DB, ctx.from!.id, ctx.from!.language_code, ctx.from!.username);
  const keyboard = new InlineKeyboard()
    .text(t(user.language, "delete.confirmYesButton"), CALLBACK_CONFIRM)
    .text(t(user.language, "delete.confirmNoButton"), CALLBACK_CANCEL);
  await ctx.reply(t(user.language, "delete.confirm"), { reply_markup: keyboard });
}

/**
 * Handles the answer to `/delete`. The buttons carry no user id: they act
 * on whoever taps them, so nobody can delete anyone else's data.
 */
export async function handleDeleteCallback(ctx: Context, env: Env): Promise<void> {
  const userId = ctx.from!.id;
  const [user, event] = await Promise.all([
    ensureUser(env.DB, userId, ctx.from!.language_code, ctx.from!.username),
    getCurrentEvent(env.DB, userId),
  ]);
  await ctx.answerCallbackQuery();
  if (ctx.callbackQuery?.data !== CALLBACK_CONFIRM) {
    await ctx.editMessageText(t(user.language, "delete.cancelled"));
    return;
  }

  const outcome = event ? await runSuccession(env.DB, ctx.api, event, userId) : null;
  await deleteUserData(env.DB, userId);
  await ctx.editMessageText(t(user.language, "delete.done"));

  // Their name may be on everyone else's live status message.
  if (event?.status === "active" && outcome?.kind !== "closedAbandoned") {
    await broadcastPasscodeUpdate(ctx.api, env.DB, event);
  }
}
