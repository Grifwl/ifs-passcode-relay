import { describe, expect, it } from "vitest";
import { SUPPORTED_LANGUAGES } from "../src/domain/language.js";
import { catalogs, type MessageKey } from "../src/i18n/catalog.js";

const keys = Object.keys(catalogs.en) as MessageKey[];

/** Renders a message with every parameter set to a visible marker, and lists the markers that appear. */
function placeholders(lang: keyof typeof catalogs, key: MessageKey): string[] {
  const params = new Proxy({} as Record<string, string>, { get: (_target, name) => `{${String(name)}}` });
  return [...new Set(catalogs[lang][key](params).match(/\{\w+\}/g) ?? [])].sort();
}

describe("translation catalog", () => {
  it("has a catalog for exactly the supported languages", () => {
    expect(Object.keys(catalogs).sort()).toEqual([...SUPPORTED_LANGUAGES].sort());
  });

  // A translation that drops or misspells a parameter still type-checks,
  // so the rendered markers are compared against the English message.
  it.each(SUPPORTED_LANGUAGES)("%s defines every message with the same parameters as English", (lang) => {
    expect(Object.keys(catalogs[lang]).sort()).toEqual([...keys].sort());
    for (const key of keys) {
      expect(placeholders(lang, key), key).toEqual(placeholders("en", key));
      expect(catalogs[lang][key]({}).trim(), key).not.toBe("");
    }
  });
});
