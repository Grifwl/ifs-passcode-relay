import { Api } from "grammy";
import type { MiddlewareHandler } from "hono";
import type { Env } from "../env.js";
import { addDailyUsage, countingDatabase, markUsageAlerted } from "../db/usage.js";
import { getUser } from "../db/users.js";
import { shouldAlertUsage, usagePercentages, type DatabaseUsage } from "../domain/usage.js";
import { t } from "../i18n/index.js";

/**
 * Adds a request's database usage to today's total and, the first time in
 * the day that it passes the alert threshold, messages the bot's operator.
 * Without `OPERATOR_CHAT_ID` the usage is still recorded, just not
 * reported.
 */
export async function recordUsage(env: Env, usage: DatabaseUsage, api: Api = new Api(env.BOT_TOKEN)): Promise<void> {
  const day = new Date().toISOString().slice(0, 10);
  const total = await addDailyUsage(env.DB, day, usage);

  if (!env.OPERATOR_CHAT_ID || total.alerted || !shouldAlertUsage(total)) return;
  if (!(await markUsageAlerted(env.DB, day))) return;

  // In a private chat the chat id is the user's own id, so it also finds
  // the operator's language.
  const operator = await getUser(env.DB, Number(env.OPERATOR_CHAT_ID));
  await api.sendMessage(env.OPERATOR_CHAT_ID, t(operator?.language ?? "en", "usage.alert", usagePercentages(total)));
}

/**
 * Hono middleware that counts the database rows used by a request and
 * records them once it has been handled. A request that never touched the
 * database records nothing, so rejected webhook calls can't be used to
 * cause writes. Failing to record is only logged: it must never affect
 * the request itself.
 */
export const trackUsage: MiddlewareHandler<{ Bindings: Env }> = async (c, next) => {
  const env = c.env;
  const usage: DatabaseUsage = { rowsRead: 0, rowsWritten: 0 };
  c.env = { ...env, DB: countingDatabase(env.DB, usage) };
  await next();

  if (usage.rowsRead === 0 && usage.rowsWritten === 0) return;
  try {
    await recordUsage(env, usage);
  } catch (err) {
    console.error(`Recording database usage failed: ${err instanceof Error ? err.message : String(err)}`);
  }
};
