import { Hono, type Context } from "hono";
import { webhookCallback } from "grammy";
import type { Env } from "./env.js";
import { createBot } from "./bot.js";
import { renderLandingPage } from "./landing.js";
import { renderPrivacyPage } from "./privacy.js";
import { resolveLanguage, isSupportedLanguage, type SupportedLanguage } from "./domain/language.js";
import { adminApp } from "./admin/routes.js";
import { deleteExpiredBlocks } from "./db/privacy.js";
import { trackUsage } from "./services/usage.js";

export const app = new Hono<{ Bindings: Env }>();

// Every route that uses the database, so the daily total covers them all.
app.use("/telegram/webhook", trackUsage);
app.use("/admin/*", trackUsage);

app.route("/admin", adminApp);

/** The language to show a public page in. */
function pageLanguage(c: Context): SupportedLanguage {
  // A `?lang=` query param (set by clicking one of the footer's language
  // links, see page.ts's renderFooterLanguages) always wins over the
  // browser's Accept-Language header, which is only ever a fallback guess
  // and can't be corrected by the visitor otherwise.
  const requestedLang = c.req.query("lang");
  if (requestedLang && isSupportedLanguage(requestedLang)) return requestedLang;
  const preferred = c.req.header("Accept-Language")?.split(",")[0]?.trim();
  return resolveLanguage(preferred);
}

app.get("/", (c) => c.html(renderLandingPage(pageLanguage(c))));
app.get("/privacy", (c) => c.html(renderPrivacyPage(pageLanguage(c))));

// Browsers request this opportunistically; the actual favicon is
// logo.png (served as a static asset, see wrangler.toml's [assets]).
app.get("/favicon.ico", (c) => c.redirect("/logo.png", 302));

app.post("/telegram/webhook", async (c) => {
  const bot = createBot(c.env);
  const handleUpdate = webhookCallback(bot, "hono", {
    secretToken: c.env.TELEGRAM_WEBHOOK_SECRET,
    // Cutting up a large image can take longer than grammY's default of
    // 10 seconds.
    timeoutMilliseconds: 50_000,
  });
  try {
    return await handleUpdate(c);
  } catch (err) {
    // grammY's `bot.catch()` only fires for long polling, never for
    // webhook mode (bot.handleUpdate() just rethrows a BotError) — this
    // try/catch is the actual place errors land here. BotError wraps
    // the full Context, whose .api carries the bot token in plain text,
    // so only ever log `.message` (a plain string), never the error
    // object itself: Hono's default error handling would otherwise
    // print it raw once rethrown. Still return 200 so Telegram doesn't
    // retry the same failing update forever.
    const message = err instanceof Error ? err.message : String(err);
    console.error(`Webhook update failed: ${message}`);
    return c.body(null, 200);
  }
});

export default {
  fetch: app.fetch,
  /** Runs every hour (see wrangler.toml's [triggers]). */
  async scheduled(_controller, env) {
    await deleteExpiredBlocks(env.DB);
  },
} satisfies ExportedHandler<Env>;
