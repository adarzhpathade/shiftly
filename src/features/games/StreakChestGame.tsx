"use client";

import Link from "next/link";
import { useState } from "react";
import {
  BracketHeadline,
  Button,
  Card,
  Chip,
  GameObject,
  Pop,
  Sticker,
} from "@/components/ui";
import { Confetti } from "@/features/celebrations/Confetti";
import type { FinishMiniGameFn } from "./types";
import { useMiniGameReward } from "./useMiniGameReward";

export function StreakChestGame({
  streakDays,
  initiallyClaimed,
  onFinish,
}: {
  streakDays: number;
  initiallyClaimed: boolean;
  onFinish: FinishMiniGameFn;
}) {
  const [opened, setOpened] = useState(initiallyClaimed);
  const {
    saving,
    xpEarned,
    saveError,
    alreadyClaimed,
    shieldGranted,
    submitReward,
  } = useMiniGameReward("streak-chest", onFinish);

  const handleOpen = async () => {
    if (opened || saving) return;
    const res = await submitReward(1, true);
    if (res) {
      setOpened(true);
    }
  };

  const shieldOn = shieldGranted || (initiallyClaimed && streakDays >= 1);

  return (
    <div className="relative mt-4 flex flex-col gap-4">
      {opened && !initiallyClaimed && !alreadyClaimed && <Confetti />}

      <Card
        tone={opened ? "lime" : "peach"}
        padding="lg"
        className="relative overflow-hidden text-center"
      >
        <div className="flex justify-center">
          <Pop key={opened ? "open" : "closed"}>
            <GameObject name={opened ? "coin" : "gift"} size={108} float />
          </Pop>
        </div>

        <div className="mt-2 flex flex-wrap justify-center gap-2">
          <Chip tone="paper">{streakDays}-day streak</Chip>
          {shieldOn && <Chip tone="paper">Streak Shield active</Chip>}
        </div>

        <BracketHeadline size="h2" className="mt-3">
          {opened ? "Chest [Opened!]" : "Daily [Shift] Box"}
        </BracketHeadline>

        <p className="mt-2 text-sm font-medium text-ink/80">
          {opened
            ? alreadyClaimed || initiallyClaimed
              ? "You already claimed today's Streak Chest. Come back tomorrow to keep your streak going!"
              : `Awesome! You unwrapped +${xpEarned ?? 0} bonus XP${shieldOn ? " and activated a Streak Shield for today" : ""}.`
            : "Tap below to pop open today's mystery chest. Longer streaks unlock bigger XP drops and a Streak Shield!"}
        </p>

        {saveError && (
          <p className="mt-3 rounded-xl bg-paper/80 px-3 py-2 text-xs font-bold text-red">
            {saveError}
          </p>
        )}

        <div className="pointer-events-none absolute -right-2 -bottom-2 opacity-90">
          <Sticker pose={opened ? "cheer" : "wave"} size={66} />
        </div>
      </Card>

      {!opened ? (
        <Button
          variant="ink"
          size="lg"
          loading={saving}
          onClick={handleOpen}
          className="w-full"
        >
          Open today&apos;s chest
        </Button>
      ) : (
        <Link
          href="/games"
          className="inline-flex min-h-13 w-full items-center justify-center rounded-pill bg-ink px-6 text-sm font-extrabold text-cream transition-transform duration-300 ease-spring active:scale-95"
        >
          Back to Skill Arcade
        </Link>
      )}
    </div>
  );
}
