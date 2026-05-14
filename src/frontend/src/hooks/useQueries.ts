import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createActor } from "../backend";
import type {
  LeaderboardEntry,
  ScoreEntry,
  SubmitScoreResult,
} from "../backend.d.ts";
import type {
  ChallengeDefinitionResult,
  ChallengeMedalResult,
  DailyChallengeResult,
  DailyChallengeStatusResult,
  PlayerBadgesResult,
  PlayerProfileResult,
  SubmitChallengeResultPayload,
  SurvivalLeaderboardEntry,
  SurvivalScoreEntry,
  UnlockAchievementsResult,
} from "../types/extendedBackend";

// ─── Classic Mode ─────────────────────────────────────────────────────────────

export function useLeaderboard() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<LeaderboardEntry[]>({
    queryKey: ["leaderboard"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getLeaderboard();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 30_000,
  });
}

export function usePersonalBest() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<ScoreEntry | null>({
    queryKey: ["personalBest"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getPersonalBest();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSubmitScore() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation<
    SubmitScoreResult,
    Error,
    { score: number; duckHits: number; misses: number; peakCombo: number }
  >({
    mutationFn: async ({ score, duckHits, misses, peakCombo }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.submitScore(
        BigInt(score),
        BigInt(duckHits),
        BigInt(misses),
        BigInt(peakCombo),
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["leaderboard"] });
      qc.invalidateQueries({ queryKey: ["personalBest"] });
    },
  });
}

export function useSetDisplayName() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: async (name: string) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.setDisplayName(name);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["leaderboard"] });
    },
  });
}

// ─── Survival Mode ────────────────────────────────────────────────────────────

export function useSurvivalLeaderboard() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<SurvivalLeaderboardEntry[]>({
    queryKey: ["survivalLeaderboard"],
    queryFn: async () => {
      if (!actor) return [];
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (actor as any).getSurvivalLeaderboard();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 30_000,
  });
}

export function useSurvivalPersonalBest() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<SurvivalScoreEntry | null>({
    queryKey: ["survivalPersonalBest"],
    queryFn: async () => {
      if (!actor) return null;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (actor as any).getSurvivalPersonalBest();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSubmitSurvivalScore() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation<
    SubmitScoreResult,
    Error,
    {
      waveNumber: number;
      ducksHit: number;
      score: number;
      misses: number;
      peakCombo: number;
    }
  >({
    mutationFn: async ({ waveNumber, ducksHit, score, misses, peakCombo }) => {
      if (!actor) throw new Error("Actor not ready");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (actor as any).submitSurvivalScore(
        BigInt(score),
        BigInt(waveNumber),
        BigInt(ducksHit),
        BigInt(misses),
        BigInt(peakCombo),
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["survivalLeaderboard"] });
      qc.invalidateQueries({ queryKey: ["survivalPersonalBest"] });
    },
  });
}

// ─── Challenge Mode ───────────────────────────────────────────────────────────

export function useChallengeDefinitions() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<ChallengeDefinitionResult[]>({
    queryKey: ["challengeDefinitions"],
    queryFn: async () => {
      if (!actor) return [];
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (actor as any).getChallengeDefinitions();
    },
    enabled: !!actor && !isFetching,
    staleTime: 5 * 60_000,
  });
}

export function useSubmitChallengeResult() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation<SubmitScoreResult, Error, SubmitChallengeResultPayload>({
    mutationFn: async ({ challengeId, score, completionPct, timeUsed }) => {
      if (!actor) throw new Error("Actor not ready");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (actor as any).submitChallengeResult(
        BigInt(challengeId) || BigInt(0),
        BigInt(score),
        BigInt(completionPct),
        BigInt(timeUsed),
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["challengeMedals"] });
      qc.invalidateQueries({ queryKey: ["playerProfile"] });
    },
  });
}

export function useChallengeMedals() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<ChallengeMedalResult[]>({
    queryKey: ["challengeMedals"],
    queryFn: async () => {
      if (!actor) return [];
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (actor as any).getChallengeMedals();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Daily Challenge ──────────────────────────────────────────────────────────

export function useDailyChallenge() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<DailyChallengeResult | null>({
    queryKey: ["dailyChallenge"],
    queryFn: async () => {
      if (!actor) return null;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (actor as any).getDailyChallenge();
    },
    enabled: !!actor && !isFetching,
    staleTime: 60_000,
  });
}

export function useSubmitDailyChallenge() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation<SubmitScoreResult, Error, { completionPct: number }>({
    mutationFn: async ({ completionPct }) => {
      if (!actor) throw new Error("Actor not ready");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (actor as any).submitDailyChallenge(BigInt(completionPct));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["dailyChallengeStatus"] });
      qc.invalidateQueries({ queryKey: ["dailyChallengeHistory"] });
      qc.invalidateQueries({ queryKey: ["playerProfile"] });
    },
  });
}

export function useDailyChallengeStatus() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<DailyChallengeStatusResult | null>({
    queryKey: ["dailyChallengeStatus"],
    queryFn: async () => {
      if (!actor) return null;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (actor as any).getDailyChallengeStatus();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 60_000,
  });
}

export function useDailyChallengeHistory() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<DailyChallengeStatusResult[]>({
    queryKey: ["dailyChallengeHistory"],
    queryFn: async () => {
      if (!actor) return [];
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (actor as any).getDailyChallengeHistory();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Player Profile & Badges ──────────────────────────────────────────────────

export function usePlayerProfile() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<PlayerProfileResult | null>({
    queryKey: ["playerProfile"],
    queryFn: async () => {
      if (!actor) return null;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (actor as any).getPlayerProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function usePlayerBadges() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<PlayerBadgesResult[]>({
    queryKey: ["playerBadges"],
    queryFn: async () => {
      if (!actor) return [];
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (actor as any).getPlayerBadges();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCheckAndUnlockAchievements() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation<UnlockAchievementsResult, Error, void>({
    mutationFn: async () => {
      if (!actor) throw new Error("Actor not ready");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (actor as any).checkAndUnlockAchievements();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["playerBadges"] });
      qc.invalidateQueries({ queryKey: ["playerProfile"] });
    },
  });
}
