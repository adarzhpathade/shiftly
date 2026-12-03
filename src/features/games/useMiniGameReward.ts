"use client";

import { useCallback, useState } from "react";
import { useCelebrate } from "@/features/celebrations";
import type { MiniGameKey } from "@/lib/games";
import type { FinishMiniGameFn } from "./types";

export function useMiniGameReward(
  gameKey: MiniGameKey,
  onFinish: FinishMiniGameFn,
) {
  const celebrate = useCelebrate();
  const [saving, setSaving] = useState(false);
  const [xpEarned, setXpEarned] = useState<number | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [alreadyClaimed, setAlreadyClaimed] = useState(false);
  const [shieldGranted, setShieldGranted] = useState(false);

  const submitReward = useCallback(
    async (scoreRatio: number, won: boolean) => {
      setSaving(true);
      setSaveError(null);
      try {
        const res = await onFinish({ gameKey, scoreRatio, won });
        if (!res.ok) {
          setSaveError(res.error);
          return null;
        }
        setXpEarned(res.result.xpEarned);
        setAlreadyClaimed(Boolean(res.result.alreadyClaimed));
        setShieldGranted(Boolean(res.result.shieldGranted));
        if (res.celebrations.length > 0) {
          celebrate(res.celebrations);
        }
        return res.result;
      } catch (err) {
        setSaveError(
          err instanceof Error ? err.message : "Could not save reward",
        );
        return null;
      } finally {
        setSaving(false);
      }
    },
    [celebrate, gameKey, onFinish],
  );

  const resetReward = useCallback(() => {
    setSaving(false);
    setXpEarned(null);
    setSaveError(null);
    setAlreadyClaimed(false);
    setShieldGranted(false);
  }, []);

  return {
    saving,
    xpEarned,
    saveError,
    alreadyClaimed,
    shieldGranted,
    submitReward,
    resetReward,
  };
}
