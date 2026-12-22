import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isAdminInactiveEnoughToClaim, isClaimResolvable } from "../../src/domain/claim.js";
import { pickSuccessor, type SuccessionCandidate } from "../../src/domain/succession.js";

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("pickSuccessor", () => {
  const candidate = (
    userId: number,
    trustStatus: SuccessionCandidate["trustStatus"],
    reportCount: number
  ): SuccessionCandidate => ({ userId, trustStatus, reportCount });

  it("prefers a trusted participant over a more active neutral one", () => {
    expect(pickSuccessor([candidate(1, null, 9), candidate(2, "trusted", 0)])).toBe(2);
  });

  it("picks the most active participant of the pool", () => {
    expect(pickSuccessor([candidate(1, "trusted", 2), candidate(2, "trusted", 5)])).toBe(2);
    expect(pickSuccessor([candidate(1, null, 2), candidate(2, null, 5)])).toBe(2);
  });

  it("never picks a troll", () => {
    expect(pickSuccessor([candidate(1, "troll", 9), candidate(2, null, 0)])).toBe(2);
    expect(pickSuccessor([candidate(1, "troll", 9)])).toBeNull();
    expect(pickSuccessor([])).toBeNull();
  });

  it("breaks ties at random", () => {
    const tied = [candidate(1, null, 3), candidate(2, null, 3), candidate(3, null, 1)];
    const random = vi.spyOn(Math, "random");
    random.mockReturnValue(0);
    expect(pickSuccessor(tied)).toBe(1);
    random.mockReturnValue(0.99);
    expect(pickSuccessor(tied)).toBe(2);
  });
});

describe("claim timing", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-08-01T12:00:00Z"));
  });

  it("requires 30 minutes of inactivity, reading D1 timestamps as UTC", () => {
    expect(isAdminInactiveEnoughToClaim("2026-08-01 11:30:01")).toBe(false);
    expect(isAdminInactiveEnoughToClaim("2026-08-01 11:30:00")).toBe(true);
  });

  it("gives the administrator 5 minutes to respond", () => {
    expect(isClaimResolvable("2026-08-01 11:55:01")).toBe(false);
    expect(isClaimResolvable("2026-08-01 11:55:00")).toBe(true);
  });
});
