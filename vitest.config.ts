import { cloudflareTest, readD1Migrations } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

/**
 * Runs the tests inside the Workers runtime against a local, throwaway D1
 * database.
 *
 * The bindings are declared here instead of being read from
 * `wrangler.toml`, because that would also load `.dev.vars`, and with it
 * the real bot token. `outboundService` answers every network request
 * locally for the same reason: no test can ever reach Telegram. The only
 * request it accepts is the download of a file sent to the bot, whose
 * content doesn't matter because Cloudflare Images is replaced too (see
 * `test/sheet.ts`).
 */
export default defineConfig({
  plugins: [
    cloudflareTest(async () => ({
      miniflare: {
        compatibilityDate: "2024-11-01",
        compatibilityFlags: ["nodejs_compat"],
        d1Databases: ["DB"],
        bindings: {
          BOT_TOKEN: "1:test-token",
          TELEGRAM_WEBHOOK_SECRET: "test-webhook-secret",
          ADMIN_DASHBOARD_PASSWORD: "test-password",
          ADMIN_SESSION_SECRET: "test-session-secret",
          TEST_MIGRATIONS: await readD1Migrations("./migrations"),
        },
        outboundService: (request: { url: string }) =>
          request.url === "https://api.telegram.org/file/bot1:test-token/sheet"
            ? new Response("sheet")
            : new Response("Network access is disabled in tests", { status: 503 }),
      },
    })),
  ],
  test: {
    include: ["test/**/*.test.ts"],
    setupFiles: ["./test/setup.ts"],
  },
});
