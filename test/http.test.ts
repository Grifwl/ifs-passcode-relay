import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { t } from "../src/i18n/index.js";
import { app } from "../src/index.js";

/** Rows recorded in `daily_usage` so far. */
const usageRows = async () => (await env.DB.prepare("SELECT * FROM daily_usage").all()).results;

describe("landing page", () => {
  it("follows the browser language unless ?lang= overrides it", async () => {
    const headers = { "Accept-Language": "ca-ES,ca;q=0.9" };
    expect(await (await app.request("/", { headers }, env)).text()).toContain('<html lang="ca"');
    expect(await (await app.request("/?lang=eu", { headers }, env)).text()).toContain('<html lang="eu"');
  });
});

describe("unofficial notice", () => {
  it.each(["en", "ca", "es", "fr", "gl", "eu", "pt", "it", "de"] as const)("is on the landing page in %s", async (lang) => {
    const html = (await (await app.request(`/?lang=${lang}`, {}, env)).text()).replaceAll("&#39;", "'");
    expect(html).toContain(t(lang, "notice.unofficial"));
    expect(html).toContain(t(lang, "notice.trademark"));
  });
});

describe("privacy page", () => {
  it("exists in every language and is linked from the landing page", async () => {
    const titles = new Set<string>();
    for (const lang of ["en", "ca", "es", "fr", "gl", "eu", "pt", "it", "de"]) {
      const html = await (await app.request(`/privacy?lang=${lang}`, {}, env)).text();
      expect(html).toContain(`<html lang="${lang}"`);
      expect(html).toContain("<code>/delete</code>");
      expect(html).toMatch(/<strong>[^<]*24/);
      expect(html.match(/<h2>/g)).toHaveLength(7);
      titles.add(/<h2>(.*?)<\/h2>/.exec(html)![1]!);
      expect(await (await app.request(`/?lang=${lang}`, {}, env)).text()).toContain(`href="/privacy?lang=${lang}"`);
    }
    expect(titles.size).toBe(9);
  });
});

describe("webhook", () => {
  it("rejects requests without the secret token", async () => {
    const response = await app.request("/telegram/webhook", { method: "POST", body: "{}" }, env);
    expect(response.status).toBe(401);
    expect(await usageRows()).toEqual([]);
  });

  it("records the database usage of an accepted update", async () => {
    const response = await app.request(
      "/telegram/webhook",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Telegram-Bot-Api-Secret-Token": "test-webhook-secret" },
        body: JSON.stringify({ update_id: 1, message: { message_id: 1, date: 0, chat: { id: 1, type: "private" }, from: { id: 1, first_name: "Anna", is_bot: false }, photo: [] } }),
      },
      env
    );
    expect(response.status).toBe(200);
    expect(await usageRows()).toHaveLength(1);
  });
});

describe("admin dashboard", () => {
  /** Submits the login form with the given password. */
  const login = (password: string) =>
    app.request("/admin/login", { method: "POST", body: new URLSearchParams({ password }) }, env);

  it("keeps the data behind the login", async () => {
    expect((await app.request("/admin", {}, env)).headers.get("Location")).toBe("/admin/login");
    expect((await app.request("/admin/api/data", {}, env)).status).toBe(401);
    expect((await login("wrong")).status).toBe(401);
  });

  it("serves the data to a valid session only", async () => {
    const cookie = (await login("test-password")).headers.get("Set-Cookie")!.split(";")[0]!;
    expect((await app.request("/admin/api/data", { headers: { Cookie: cookie } }, env)).status).toBe(200);
    expect((await app.request("/admin/api/data", { headers: { Cookie: `${cookie}0` } }, env)).status).toBe(401);
  });
});
