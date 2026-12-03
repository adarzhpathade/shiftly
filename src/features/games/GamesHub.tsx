"use client";

import Link from "next/link";
import {
  BracketHeadline,
  Card,
  Chip,
  GameObject,
  Rise,
  Stagger,
  ThemeColor,
  cn,
} from "@/components/ui";
import { MINI_GAMES, type GamesHubSummary } from "@/lib/games";
import type { ColorToken } from "@/lib/types";

const TONE_BG: Record<ColorToken, string> = {
  peach: "bg-peach text-ink",
  sky: "bg-sky text-ink",
  lav: "bg-lav text-ink",
  lime: "bg-lime text-ink",
};

export interface GamesHubProps {
  summary: GamesHubSummary;
}

export function GamesHub({ summary }: GamesHubProps) {
  const { teamGoal } = summary;
  const teamPct = Math.min(
    100,
    Math.round((teamGoal.weeklyXp / Math.max(1, teamGoal.targetXp)) * 100),
  );

  return (
    <main className="mx-auto w-full max-w-md px-gutter pt-6">
      <ThemeColor color="cream" />

      <div className="flex items-center justify-between gap-2">
        <Link
          href="/"
          className="inline-flex min-h-10 items-center gap-1 rounded-pill bg-paper px-3.5 text-xs font-extrabold text-ink transition-transform duration-300 ease-spring active:scale-95"
        >
          <span aria-hidden="true">←</span> Home
        </Link>
        <div className="flex items-center gap-1.5">
          <Chip tone="paper">Lv {summary.userLevel}</Chip>
          <Chip tone="lime">{summary.userXp} XP</Chip>
        </div>
      </div>

      <p className="mt-5 text-[13px] font-bold tracking-[0.06em] text-ink-soft uppercase">
        Skill Arcade · {summary.playsToday} played today
      </p>
      <BracketHeadline size="h1" className="mt-1.5">
        {"Play fast,\n[level] up"}
      </BracketHeadline>

      <Stagger className="mt-5 flex flex-col gap-3.5" gap={0.06}>
        {/* Team Shift Goal (Co-op Challenge) */}
        <Rise>
          <Card tone="ink" padding="md" className="rounded-[24px]">
            <div className="flex items-center gap-3">
              <GameObject name="medal" size={56} float className="flex-none" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-pill bg-lime px-2.5 py-0.5 text-[11px] font-extrabold text-ink">
                    Team Shift Goal
                  </span>
                  <span className="text-xs font-bold text-cream/80">
                    {teamGoal.memberCount} players
                  </span>
                </div>
                <p className="mt-1.5 truncate text-base font-extrabold text-cream">
                  {teamGoal.teamName}
                </p>
                <div className="mt-2 h-2.5 overflow-hidden rounded-pill bg-paper/20">
                  <div
                    className="h-full rounded-pill bg-lime transition-[width] duration-700 ease-out"
                    style={{ width: `${teamPct}%` }}
                  />
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[11.5px] font-semibold text-cream/80">
                  <span>
                    {teamGoal.weeklyXp} / {teamGoal.targetXp} weekly XP
                  </span>
                  <span>{teamPct}%</span>
                </div>
                {teamGoal.topContributor && (
                  <p className="mt-1 truncate text-[11px] text-lime">
                    Top contributor: {teamGoal.topContributor}
                  </p>
                )}
              </div>
            </div>
          </Card>
        </Rise>

        {/* Mini-Games List */}
        {MINI_GAMES.map((game, i) => {
          const isChest = game.key === "streak-chest";
          const claimed = isChest && summary.chestClaimedToday;
          return (
            <Rise key={game.key}>
              <Link
                href={`/games/${game.key}`}
                data-game={game.key}
                className={cn(
                  "relative block overflow-hidden rounded-card p-4 transition-transform duration-300 ease-spring active:scale-[0.98]",
                  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lav-ink",
                  TONE_BG[game.tone],
                )}
              >
                <div className="flex items-center gap-3">
                  <GameObject
                    name={game.objectKey}
                    size={72}
                    float
                    floatDelay={-i * 0.9}
                    className="flex-none"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-pill bg-paper/75 px-2.5 py-0.5 text-[11px] font-bold">
                        {game.skillLabel}
                      </span>
                      <span className="rounded-pill bg-paper/55 px-2 py-0.5 text-[11px] font-bold">
                        {game.durationLabel}
                      </span>
                    </div>
                    <h2 className="mt-1.5 text-[21px] leading-none font-extrabold tracking-[-0.02em]">
                      {game.title}
                    </h2>
                    <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-[1.3] font-medium text-ink/80">
                      {game.tagline}
                    </p>
                  </div>
                </div>
                <div className="mt-3.5 flex items-center justify-between">
                  <span className="rounded-pill bg-paper/75 px-3 py-1 text-xs font-extrabold">
                    {claimed
                      ? summary.shieldActiveToday
                        ? "Claimed · Shield active"
                        : "Claimed today"
                      : `Up to +${game.maxXp} XP`}
                  </span>
                  <span className="inline-flex min-h-9 items-center rounded-pill bg-ink px-4 text-[13px] font-extrabold text-cream">
                    {isChest ? (claimed ? "View" : "Open") : "Play"}
                  </span>
                </div>
              </Link>
            </Rise>
          );
        })}
      </Stagger>
    </main>
  );
}
