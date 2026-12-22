/**
 * Cloudflare Workers bindings and secrets available to every request, as
 * declared in `wrangler.toml` and via `wrangler secret put` / `.dev.vars`.
 */
export interface Env {
  DB: D1Database;
  /** Cloudflare Images, used to cut up the image with the portal photos (see src/services/photoSheet.ts). */
  IMAGES: ImagesBinding;
  BOT_TOKEN: string;
  TELEGRAM_WEBHOOK_SECRET: string;
  /** Login password for the private, read-only admin dashboard at /admin. */
  ADMIN_DASHBOARD_PASSWORD: string;
  /** Random key used to sign the admin dashboard's session cookie (see src/admin/auth.ts). */
  ADMIN_SESSION_SECRET: string;
  /** Telegram chat to warn when the daily database usage gets high (see src/services/usage.ts). Optional. */
  OPERATOR_CHAT_ID?: string;
}
