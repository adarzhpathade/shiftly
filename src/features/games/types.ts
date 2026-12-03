import type { CelebrationEvent } from "@/lib/celebrations";
import type { CompleteMiniGameResult, MiniGameKey } from "@/lib/games";

export type FinishMiniGamePayload = {
  readonly gameKey: MiniGameKey;
  readonly scoreRatio: number;
  readonly won: boolean;
};

export type FinishMiniGameResponse =
  | {
      readonly ok: true;
      readonly result: CompleteMiniGameResult;
      readonly celebrations: readonly CelebrationEvent[];
    }
  | {
      readonly ok: false;
      readonly error: string;
    };

export type FinishMiniGameFn = (
  payload: FinishMiniGamePayload,
) => Promise<FinishMiniGameResponse>;
