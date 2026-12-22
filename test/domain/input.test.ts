import { describe, expect, it } from "vitest";
import { generateEventCode } from "../../src/domain/codeGen.js";
import { formatDisplayName } from "../../src/domain/displayName.js";
import { escapeHtml } from "../../src/domain/html.js";
import { isSupportedLanguage, resolveLanguage } from "../../src/domain/language.js";
import {
  DEFAULT_PATTERN,
  isValidPattern,
  normalizeValue,
  parsePattern,
  valueMatchesSlotType,
} from "../../src/domain/pattern.js";
import { parseShareTextCallback } from "../../src/domain/shareText.js";
import { parseSubmissionText } from "../../src/domain/submitParser.js";

describe("patterns", () => {
  it("expands the default pattern to 11 slots, with the word as a single slot", () => {
    const slots = parsePattern(DEFAULT_PATTERN);
    expect(slots.map((s) => s.position)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    expect(slots.map((s) => s.type[0]).join("")).toBe("lllddwdddll");
  });

  it.each(["", "x", "XX8", "X 9"])("rejects %j", (pattern) => {
    expect(isValidPattern(pattern)).toBe(false);
    expect(() => parsePattern(pattern)).toThrow();
  });

  it.each([
    ["a", "letter", true],
    ["7", "letter", false],
    ["AB", "letter", false],
    ["7", "digit", true],
    ["77", "digit", false],
    ["glyph", "word", true],
    ["GL1PH", "word", false],
  ] as const)("checks %j as a %s: %s", (value, type, expected) => {
    expect(valueMatchesSlotType(value, type)).toBe(expected);
  });

  it("stores values in upper case", () => {
    expect(normalizeValue("glyph")).toBe("GLYPH");
  });
});

describe("parseSubmissionText", () => {
  it.each([
    ["5 A", 5, "A"],
    ["6: GLYPH", 6, "GLYPH"],
    ["7-3", 7, "3"],
    ["8) k", 8, "k"],
    ["  11   x ", 11, "x"],
    ["5", 5, null],
    ["12", 12, null],
  ])("reads %j", (text, position, value) => {
    expect(parseSubmissionText(text)).toEqual({ position, value });
  });

  it.each(["", "hello", "A 5", "5 A B"])("does not read %j as a report", (text) => {
    expect(parseSubmissionText(text)).toBeNull();
  });
});

describe("languages", () => {
  it.each([
    ["ca", "ca"],
    ["pt-BR", "pt"],
    ["ES-es", "es"],
    ["ja", "en"],
    ["", "en"],
    [undefined, "en"],
  ])("resolves %j to %s", (code, expected) => {
    expect(resolveLanguage(code)).toBe(expected);
  });

  it("only accepts exact language codes", () => {
    expect(isSupportedLanguage("gl")).toBe(true);
    expect(isSupportedLanguage("pt-BR")).toBe(false);
  });
});

describe("text helpers", () => {
  it("generates six-character join codes without easily confused characters", () => {
    for (let i = 0; i < 200; i++) expect(generateEventCode()).toMatch(/^[A-HJ-NP-Z2-9]{6}$/);
  });

  it("escapes Telegram's special HTML characters", () => {
    expect(escapeHtml("<b>A & B</b>")).toBe("&lt;b&gt;A &amp; B&lt;/b&gt;");
  });

  it("prefers the username as display name", () => {
    expect(formatDisplayName("anna", "Anna")).toBe("@anna");
    expect(formatDisplayName(null, "Anna")).toBe("Anna");
  });

  it("parses share-text buttons and ignores malformed ones", () => {
    expect(parseShareTextCallback("sharetext:12:eu")).toEqual({ eventId: 12, lang: "eu" });
    expect(parseShareTextCallback("sharetext:12:xx")).toBeNull();
  });
});
