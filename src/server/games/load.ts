import "server-only";

import { homeRepo, leaderboardRepo } from "@/data";
import { XpSource } from "@/generated/prisma/client";
import type { GamesHubSummary, TeamGoalSummary } from "@/lib/games";
import { todayISO } from "@/lib/time";
import { getMockPlaysToday, isMockChestClaimed } from "./mock-store";

async function loadTeamGoal(userId: string, fallbackTeamName: string, userWeeklyXpFallback: number): Promise<TeamGoalSummary> {
  try {
    const board = await leaderboardRepo.get(userId, "team", "week");
    const entries = board.entries ?? [];
    if (entries.length > 0) {
      const weeklyXp = entries.reduce((sum, e) => sum + e.xp, 0);
      const sorted = [...entries].sort((a, b) => b.xp - a.xp);
      const top = sorted[0];
      const targetXp = Math.max(500, entries.length * 150);
      return {
        teamName: board.me?.user.teamName || fallbackTeamName || "Your team",
        weeklyXp,
        targetXp,
        memberCount: entries.length,
        topContributor: top ? `${top.user.name} (${top.xp} XP)` : null,
      };
    }
  } catch {
    // Fall back gracefully if leaderboard lookup fails
  }
  return {
    teamName: fallbackTeamName || "Your team",
    weeklyXp: userWeeklyXpFallback,
    targetXp: 500,
    memberCount: 1,
    topContributor: null,
  };
}

export async function loadGamePlayState(
  userId: string,
): Promise<{ readonly streakDays: number; readonly chestClaimedToday: boolean }> {
  const today = todayISO();

  if (process.env.DATA_SOURCE === "real") {
    try {
      const { db } = await import("@/server/db");
      const chestRef = `streak-chest:${today}`;
      const [user, chestHit] = await Promise.all([
        db.user.findUnique({
          where: { id: userId },
          select: { currentStreak: true },
        }),
        db.xpEvent.findFirst({
          where: { userId, source: XpSource.CHALLENGE, refId: chestRef },
          select: { id: true },
        }),
      ]);
      return {
        streakDays: user?.currentStreak ?? 0,
        chestClaimedToday: Boolean(chestHit),
      };
    } catch {
      return { streakDays: 0, chestClaimedToday: false };
    }
  }

  const home = await homeRepo.getHome(userId);
  return {
    streakDays: home.streak,
    chestClaimedToday: isMockChestClaimed(userId, today),
  };
}

export async function loadGamesHub(userId: string): Promise<GamesHubSummary> {
  const today = todayISO();
  const [home, teamGoalResult] = await Promise.all([
    homeRepo.getHome(userId),
    loadTeamGoal(userId, "", 0),
  ]);
  const teamGoal =
    teamGoalResult.teamName === "Your team" && home.user.teamName
      ? { ...teamGoalResult, teamName: home.user.teamName }
      : teamGoalResult;

  let chestClaimedToday = false;
  let playsToday = 0;

  if (process.env.DATA_SOURCE === "real") {
    try {
      const { db } = await import("@/server/db");
      const chestRef = `streak-chest:${today}`;
      const playPrefix = `mini-game:${today}:`;
      const [chestHit, playCount] = await Promise.all([
        db.xpEvent.findFirst({
          where: { userId, source: XpSource.CHALLENGE, refId: chestRef },
          select: { id: true },
        }),
        db.xpEvent.count({
          where: { userId, source: XpSource.CHALLENGE, refId: { startsWith: playPrefix } },
        }),
      ]);
      chestClaimedToday = Boolean(chestHit);
      playsToday = playCount;
    } catch {
      chestClaimedToday = false;
      playsToday = 0;
    }
  } else {
    chestClaimedToday = isMockChestClaimed(userId, today);
    playsToday = getMockPlaysToday(userId, today);
  }

  return {
    userXp: home.user.xp,
    userLevel: home.user.level,
    streakDays: home.streak,
    chestClaimedToday,
    shieldActiveToday: chestClaimedToday && home.streak >= 1,
    playsToday,
    teamGoal,
  };
}
