import { beforeEach, describe, expect, it, vi } from "vitest";
import { resetMockState } from "@/data/mock/state";
import { resetMockGamesStore } from "./mock-store";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/server/auth/session", () => ({
  requireViewer: vi.fn().mockResolvedValue({
    id: "u-me",
    name: "Aarav Mehta",
    role: "EMPLOYEE",
    teamId: "t-1",
    avatarKey: "buddy-3",
  }),
}));

import { completeMiniGameAction } from "./actions";

describe("completeMiniGameAction (mock mode)", () => {
  beforeEach(() => {
    process.env.DATA_SOURCE = "mock";
    resetMockState();
    resetMockGamesStore();
  });

  it("awards XP for a skill mini-game", async () => {
    const res = await completeMiniGameAction({
      gameKey: "ticket-blitz",
      scoreRatio: 1,
      won: true,
    });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.result.xpEarned).toBe(35);
      expect(res.result.totalXp).toBeGreaterThan(1240);
    }
  });

  it("allows claiming Streak Chest once per day and prevents double claim", async () => {
    const first = await completeMiniGameAction({
      gameKey: "streak-chest",
      scoreRatio: 1,
      won: true,
    });
    expect(first.ok).toBe(true);
    if (first.ok) {
      expect(first.result.xpEarned).toBeGreaterThan(0);
      expect(first.result.alreadyClaimed).toBeUndefined();
    }

    const second = await completeMiniGameAction({
      gameKey: "streak-chest",
      scoreRatio: 1,
      won: true,
    });
    expect(second.ok).toBe(true);
    if (second.ok) {
      expect(second.result.xpEarned).toBe(0);
      expect(second.result.alreadyClaimed).toBe(true);
    }
  });
});
