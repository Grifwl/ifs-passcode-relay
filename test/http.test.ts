import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import app from "../src/index.js";

describe("landing page", () => {
  it("follows the browser language unless ?lang= overrides it", async () => {
    const headers = { "Accept-Language": "ca-ES,ca;q=0.9" };
    expect(await (await app.request("/", { headers }, env)).text()).toContain('<html lang="ca"');
    expect(await (await app.request("/?lang=eu", { headers }, env)).text()).toContain('<html lang="eu"');
  });
});

describe("webhook", () => {
  it("rejects requests without the secret token", async () => {
    const response = await app.request("/telegram/webhook", { method: "POST", body: "{}" }, env);
    expect(response.status).toBe(401);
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
