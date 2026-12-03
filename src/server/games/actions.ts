"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { XpSource } from "@/generated/prisma/client";
import { grantXp, state } from "@/data/mock/state";
import { buildCelebrations, type CelebrationEvent } from "@/lib/celebrations";
import { levelForXp } from "@/lib/gamification";
import {
  calculateMiniGameXp,
  chestRewardForDay,
  MINI_GAME_KEYS,
  type CompleteMiniGameResult,
} from "@/lib/games";
import { todayISO } from "@/lib/time";
import { requireViewer } from "@/server/auth/session";
import { awardXp } from "@/server/progress/award";
import {
  incrementMockPlaysToday,
  isMockChestClaimed,
  markMockChestClaimed,
} from "./mock-store";

const CompleteMiniGameSchema = z.object({
  gameKey: z.enum(MINI_GAME_KEYS),
  scoreRatio: z.number().min(0).max(1),
  won: z.boolean(),
});

export type CompleteMiniGameInput = z.infer<typeof CompleteMiniGameSchema>;

export type CompleteMiniGameActionResult =
  | {
      readonly ok: true;
      readonly result: CompleteMiniGameResult;
      readonly celebrations: readonly CelebrationEvent[];
    }
  | {
      readonly ok: false;
      readonly error: string;
    };

export async function completeMiniGameAction(
  rawInput: CompleteMiniGameInput,
): Promise<CompleteMiniGameActionResult> {
  try {
    const parsed = CompleteMiniGameSchema.safeParse(rawInput);
    if (!parsed.success) {
      return { ok: false, error: "Invalid mini-game result" };
    }

    const viewer = await requireViewer();
    const { gameKey, scoreRatio, won } = parsed.data;
    const today = todayISO();

    if (process.env.DATA_SOURCE === "real") {
      const { db } = await import("@/server/db");

      const out = await db.$transaction(async (tx) => {
        const user = await tx.user.findUnique({
          where: { id: viewer.id },
          select: { xp: true, level: true, currentStreak: true },
        });
        if (!user) {
          throw new Error("User not found");
        }

        if (gameKey === "streak-chest") {
          const chestRef = `streak-chest:${today}`;
          const existing = await tx.xpEvent.findFirst({
            where: { userId: viewer.id, source: XpSource.CHALLENGE, refId: chestRef },
            select: { id: true },
          });
          if (existing) {
            return {
              result: {
                xpEarned: 0,
                totalXp: user.xp,
                level: user.level,
                alreadyClaimed: true,
                shieldGranted: user.currentStreak >= 1,
              } satisfies CompleteMiniGameResult,
              celebrations: [] as CelebrationEvent[],
            };
          }

          const reward = chestRewardForDay(user.currentStreak, today);
          const xpRes = await awardXp(tx, viewer.id, {
            source: XpSource.CHALLENGE,
            amount: reward.xp,
            refId: chestRef,
          });
          return {
            result: {
              xpEarned: reward.xp,
              totalXp: xpRes.xp,
              level: xpRes.level,
              shieldGranted: reward.grantsShield,
            } satisfies CompleteMiniGameResult,
            celebrations: buildCelebrations({ leveledUp: xpRes.leveledUp }),
          };
        }

        const xpEarned = calculateMiniGameXp(gameKey, { scoreRatio, won });
        const refId = `mini-game:${today}:${gameKey}`;
        const xpRes = await awardXp(tx, viewer.id, {
          source: XpSource.CHALLENGE,
          amount: xpEarned,
          refId,
        });
        return {
          result: {
            xpEarned,
            totalXp: xpRes.xp,
            level: xpRes.level,
          } satisfies CompleteMiniGameResult,
          celebrations: buildCelebrations({ leveledUp: xpRes.leveledUp }),
        };
      });

      revalidatePath("/");
      revalidatePath("/games");
      revalidatePath("/leaderboard");
      revalidatePath("/profile");
      return { ok: true, result: out.result, celebrations: out.celebrations };
    }

    // Mock mode
    if (gameKey === "streak-chest") {
      if (isMockChestClaimed(viewer.id, today)) {
        return {
          ok: true,
          result: {
            xpEarned: 0,
            totalXp: state.user.xp,
            level: levelForXp(state.user.xp),
            alreadyClaimed: true,
            shieldGranted: state.user.currentStreak >= 1,
          },
          celebrations: [],
        };
      }
      const reward = chestRewardForDay(state.user.currentStreak, today);
      const leveledUp = grantXp(reward.xp);
      markMockChestClaimed(viewer.id, today);
      revalidatePath("/");
      revalidatePath("/games");
      revalidatePath("/leaderboard");
      return {
        ok: true,
        result: {
          xpEarned: reward.xp,
          totalXp: state.user.xp,
          level: levelForXp(state.user.xp),
          shieldGranted: reward.grantsShield,
        },
        celebrations: buildCelebrations({ leveledUp }),
      };
    }

    const xpEarned = calculateMiniGameXp(gameKey, { scoreRatio, won });
    const leveledUp = grantXp(xpEarned);
    incrementMockPlaysToday(viewer.id, today);
    revalidatePath("/");
    revalidatePath("/games");
    revalidatePath("/leaderboard");

    return {
      ok: true,
      result: {
        xpEarned,
        totalXp: state.user.xp,
        level: levelForXp(state.user.xp),
      },
      celebrations: buildCelebrations({ leveledUp }),
    };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Failed to save mini-game reward",
    };
  }
}
