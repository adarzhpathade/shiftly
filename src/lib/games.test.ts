import { describe, expect, it } from "vitest";
import {
  blitzMultiplier,
  calculateMiniGameXp,
  chestRewardForDay,
  clampMood,
  isMiniGameKey,
  MINI_GAMES,
} from "./games";

describe("games helpers", () => {
  it("recognizes valid mini-game keys", () => {
    for (const game of MINI_GAMES) {
      expect(isMiniGameKey(game.key)).toBe(true);
    }
    expect(isMiniGameKey("unknown-game")).toBe(false);
  });

  it("scales blitz combo multiplier cleanly", () => {
    expect(blitzMultiplier(0)).toBe(1);
    expect(blitzMultiplier(1)).toBe(1);
    expect(blitzMultiplier(2)).toBe(2);
    expect(blitzMultiplier(3)).toBe(2);
    expect(blitzMultiplier(4)).toBe(3);
    expect(blitzMultiplier(9)).toBe(3);
  });

  it("clamps mood between 0 and 100", () => {
    expect(clampMood(-15)).toBe(0);
    expect(clampMood(42.6)).toBe(43);
    expect(clampMood(140)).toBe(100);
  });

  it("caps mini-game XP rewards within each game's maxXp", () => {
    expect(calculateMiniGameXp("ticket-blitz", { scoreRatio: 1, won: true })).toBe(35);
    expect(calculateMiniGameXp("ticket-blitz", { scoreRatio: 5, won: true })).toBe(35);
    expect(calculateMiniGameXp("ticket-blitz", { scoreRatio: 0, won: false })).toBe(5);
    expect(calculateMiniGameXp("tone-match", { scoreRatio: 0.6, won: true })).toBe(20);
  });

  it("computes deterministic daily streak chest reward", () => {
    const a = chestRewardForDay(3, "2026-12-03");
    const b = chestRewardForDay(3, "2026-12-03");
    expect(a).toEqual(b);
    expect(a.xp).toBeGreaterThanOrEqual(20);
    expect(a.xp).toBeLessThanOrEqual(45);
    expect(a.grantsShield).toBe(true);
    expect(chestRewardForDay(0, "2026-12-03").grantsShield).toBe(false);
  });
});
