import { describe, expect, it } from "vitest";
import {
  buildCombinations,
  buildSlotStates,
  getConflictingPositions,
  getUnresolvedPositions,
  matchPasscode,
  type SlotState,
} from "../../src/domain/passcode.js";
import { parsePattern } from "../../src/domain/pattern.js";

/** Builds a slot from `{ value: supporters }`, optionally already resolved. */
function slot(position: number, candidates: Record<string, number>, resolvedValue: string | null = null): SlotState {
  return {
    position,
    resolvedValue,
    candidates: Object.entries(candidates).map(([value, supporterCount]) => ({
      position,
      value,
      supporterCount,
      trustedCount: 0,
    })),
  };
}

/** `count` consecutive slots that each have two candidates, "A" and "B". */
function conflicts(count: number): SlotState[] {
  return Array.from({ length: count }, (_, i) => slot(i + 1, { A: 2, B: 1 }));
}

describe("buildSlotStates", () => {
  it("assigns each resolution and candidate to its own slot", () => {
    const candidate = { position: 2, value: "7", supporterCount: 1, trustedCount: 0 };
    expect(buildSlotStates(parsePattern("X9"), [{ position: 1, value: "A" }], [candidate])).toEqual([
      { position: 1, resolvedValue: "A", candidates: [] },
      { position: 2, resolvedValue: null, candidates: [candidate] },
    ]);
  });
});

describe("position listings", () => {
  const slots = [slot(4, { A: 1, B: 1 }), slot(3, { A: 1, B: 1 }, "A"), slot(2, { A: 1 }), slot(1, {})];

  it("reports only unresolved positions with several candidates as conflicting", () => {
    expect(getConflictingPositions(slots)).toEqual([4]);
  });

  it("also counts blank positions as unresolved", () => {
    expect(getUnresolvedPositions(slots)).toEqual([1, 4]);
  });
});

describe("buildCombinations", () => {
  it("marks blank slots with a placeholder", () => {
    const result = buildCombinations([slot(1, { A: 3 }), slot(2, {})]);
    expect(result).toMatchObject({ missingCount: 1, totalSlots: 2, hasConflict: false, overwhelmed: false });
    expect(result.combinations).toEqual([
      { passcode: "A_", supporterCount: null, weakestPosition: null, weakestValue: null },
    ]);
  });

  it("joins slots by position, whatever order they arrive in", () => {
    expect(buildCombinations([slot(2, { "7": 1 }), slot(1, { A: 1 })]).combinations[0]!.passcode).toBe("A7");
  });

  it("scores each combination by its least supported value, best first", () => {
    const { combinations, hasConflict } = buildCombinations([slot(1, { A: 5, B: 2 }), slot(2, { "1": 4, "2": 1 })]);
    expect(hasConflict).toBe(true);
    expect(combinations.map((c) => [c.passcode, c.supporterCount])).toEqual([
      ["A1", 4],
      ["B1", 2],
      ["A2", 1],
      ["B2", 1],
    ]);
    expect(combinations[1]).toMatchObject({ weakestPosition: 1, weakestValue: "B" });
  });

  it("uses only the resolved value of a resolved position", () => {
    const { combinations, hasConflict } = buildCombinations([slot(1, { A: 5, B: 1 }, "B")]);
    expect(combinations.map((c) => c.passcode)).toEqual(["B"]);
    expect(hasConflict).toBe(false);
  });

  it("shows every combination up to 16 and counts the rest", () => {
    expect(buildCombinations(conflicts(4))).toMatchObject({ truncatedCount: 0 });
    const result = buildCombinations(conflicts(5));
    expect(result.combinations).toHaveLength(16);
    expect(result.truncatedCount).toBe(16);
  });

  it("refuses to enumerate more than 2000 combinations", () => {
    expect(buildCombinations(conflicts(10)).overwhelmed).toBe(false);
    expect(buildCombinations(conflicts(11))).toMatchObject({
      overwhelmed: true,
      combinations: [],
      truncatedCount: 2048,
    });
  });
});

describe("matchPasscode", () => {
  const slots = [slot(1, { A: 5, B: 1 }), slot(2, { "1": 1 }), slot(3, { GLYPH: 1, GLIPH: 4 })];

  it("finds the value of every position, even the least supported ones", () => {
    expect(matchPasscode(slots, "B1GLYPH")).toEqual({
      status: "match",
      resolutions: [
        { position: 1, value: "B" },
        { position: 2, value: "1" },
        { position: 3, value: "GLYPH" },
      ],
    });
  });

  it("ignores case and whitespace", () => {
    expect(matchPasscode(slots, " a1 gliph\n").status).toBe("match");
  });

  it("rejects a passcode nobody's reports can produce", () => {
    expect(matchPasscode(slots, "C1GLYPH").status).toBe("noMatch");
    expect(matchPasscode(slots, "A1GLYPHX").status).toBe("noMatch");
  });

  it("does not accept a value discarded by a resolution", () => {
    expect(matchPasscode([slot(1, { A: 1, B: 1 }, "A")], "B").status).toBe("noMatch");
  });

  it("reports two word slots that can be split in more than one way", () => {
    expect(matchPasscode([slot(1, { AB: 1, A: 1 }), slot(2, { CD: 1, BCD: 1 })], "ABCD").status).toBe("ambiguous");
  });

  it("finds combinations beyond the 16 that are displayed", () => {
    expect(matchPasscode(conflicts(10), "BBBBBBBBBB").status).toBe("match");
  });

  it("refuses to check more than 2000 combinations", () => {
    expect(matchPasscode(conflicts(11), "AAAAAAAAAAA").status).toBe("overwhelmed");
  });
});
