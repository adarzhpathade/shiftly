/**
 * Pure mini-game definitions and scoring helpers shared by frontend and server.
 * No framework, no I/O, no clock access.
 */
import type { GameObjectName } from "@/assets/objects";
import type { ColorToken } from "./types";

export const MINI_GAME_KEYS = [
  "ticket-blitz",
  "fix-the-reply",
  "calm-the-meter",
  "tone-match",
  "streak-chest",
] as const;

export type MiniGameKey = (typeof MINI_GAME_KEYS)[number];

export function isMiniGameKey(value: string): value is MiniGameKey {
  return (MINI_GAME_KEYS as readonly string[]).includes(value);
}

export interface MiniGameMeta {
  readonly key: MiniGameKey;
  readonly title: string;
  readonly bracketTitle: string;
  readonly tagline: string;
  readonly skillLabel: string;
  readonly durationLabel: string;
  readonly tone: ColorToken;
  readonly objectKey: GameObjectName;
  readonly maxXp: number;
}

export const MINI_GAMES: readonly MiniGameMeta[] = [
  {
    key: "ticket-blitz",
    title: "Ticket Blitz",
    bracketTitle: "Ticket [Blitz]",
    tagline: "60-second rush hour! Route each customer ticket before the clock hits zero.",
    skillLabel: "Speed & triage",
    durationLabel: "60 sec",
    tone: "peach",
    objectKey: "rocket",
    maxXp: 35,
  },
  {
    key: "fix-the-reply",
    title: "Fix the Reply",
    bracketTitle: "Fix the [reply]",
    tagline: "Spot the rookie mistake in a draft response and swap in a pro fix.",
    skillLabel: "Policy & clarity",
    durationLabel: "4 rounds",
    tone: "sky",
    objectKey: "puzzle",
    maxXp: 30,
  },
  {
    key: "calm-the-meter",
    title: "Calm the Meter",
    bracketTitle: "Calm the [meter]",
    tagline: "3-turn de-escalation puzzle. Lift an angry caller from red to calm.",
    skillLabel: "De-escalation",
    durationLabel: "3 turns",
    tone: "lav",
    objectKey: "cloud",
    maxXp: 35,
  },
  {
    key: "tone-match",
    title: "Tone Match",
    bracketTitle: "Tone [Match]",
    tagline: "Read the customer's mood and pick the reply with the exact right vibe.",
    skillLabel: "Empathy & tone",
    durationLabel: "5 rounds",
    tone: "lime",
    objectKey: "bubble",
    maxXp: 30,
  },
  {
    key: "streak-chest",
    title: "Streak Chest",
    bracketTitle: "Streak [Chest]",
    tagline: "Pop open today's mystery shift box for bonus XP and a Streak Shield.",
    skillLabel: "Daily consistency",
    durationLabel: "1 / day",
    tone: "peach",
    objectKey: "gift",
    maxXp: 45,
  },
] as const;

export function getMiniGameMeta(key: MiniGameKey): MiniGameMeta {
  const found = MINI_GAMES.find((g) => g.key === key);
  if (found) return found;
  return {
    key: "ticket-blitz",
    title: "Ticket Blitz",
    bracketTitle: "Ticket [Blitz]",
    tagline: "60-second rush hour! Route each customer ticket before the clock hits zero.",
    skillLabel: "Speed & triage",
    durationLabel: "60 sec",
    tone: "peach",
    objectKey: "rocket",
    maxXp: 35,
  };
}

/** Combo multiplier for Ticket Blitz based on consecutive correct answers. */
export function blitzMultiplier(combo: number): 1 | 2 | 3 {
  if (combo >= 4) return 3;
  if (combo >= 2) return 2;
  return 1;
}

/** Clamp mood meter between 0 and 100. */
export function clampMood(value: number): number {
  return Math.min(100, Math.max(0, Math.round(value)));
}

/** Deterministic daily Streak Chest reward so client preview & server validation agree. */
export function chestRewardForDay(
  streakDays: number,
  dateIso: string,
): { xp: number; grantsShield: boolean } {
  let hash = 0;
  for (let i = 0; i < dateIso.length; i++) {
    hash = (hash * 31 + dateIso.charCodeAt(i)) % 1000;
  }
  const baseRoll = 20 + (hash % 4) * 5; // 20, 25, 30, or 35
  const streakBonus = Math.min(10, Math.max(0, streakDays) * 2);
  return {
    xp: Math.min(45, baseRoll + streakBonus),
    grantsShield: streakDays >= 1,
  };
}

/** Computes server-capped XP earned for a finished mini-game run. */
export function calculateMiniGameXp(
  key: MiniGameKey,
  input: { scoreRatio: number; won: boolean; streakDays?: number; dateIso?: string },
): number {
  if (key === "streak-chest") {
    return chestRewardForDay(input.streakDays ?? 0, input.dateIso ?? "2026-01-01").xp;
  }
  const meta = getMiniGameMeta(key);
  const ratio = Math.min(1, Math.max(0, input.scoreRatio));
  const minParticipation = 5;
  const raw = Math.round(minParticipation + (meta.maxXp - minParticipation) * ratio);
  const bonus = input.won ? 0 : 0;
  return Math.min(meta.maxXp, Math.max(minParticipation, raw + bonus));
}

export interface TeamGoalSummary {
  readonly teamName: string;
  readonly weeklyXp: number;
  readonly targetXp: number;
  readonly memberCount: number;
  readonly topContributor: string | null;
}

export interface GamesHubSummary {
  readonly userXp: number;
  readonly userLevel: number;
  readonly streakDays: number;
  readonly chestClaimedToday: boolean;
  readonly shieldActiveToday: boolean;
  readonly playsToday: number;
  readonly teamGoal: TeamGoalSummary;
}

export interface CompleteMiniGameResult {
  readonly xpEarned: number;
  readonly totalXp: number;
  readonly level: number;
  readonly alreadyClaimed?: boolean;
  readonly shieldGranted?: boolean;
}
