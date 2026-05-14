// ─── Extended backend types for multi-mode features ───────────────────────────
// These types extend the auto-generated backend.d.ts with new methods.
// The backendInterface here merges classic + new mode methods.

import type { Principal } from "@icp-sdk/core/principal";
import type { SubmitScoreResult } from "../backend.d.ts";

export type { SubmitScoreResult };

// ─── Survival ─────────────────────────────────────────────────────────────────

export interface SurvivalLeaderboardEntry {
  player: Principal;
  displayName?: string;
  waveNumber: bigint;
  ducksHit: bigint;
  score: bigint;
  rank: bigint;
  timestamp: bigint;
}

export interface SurvivalScoreEntry {
  player: Principal;
  waveNumber: bigint;
  ducksHit: bigint;
  score: bigint;
  timestamp: bigint;
}

// ─── Challenges ───────────────────────────────────────────────────────────────

export interface ChallengeDefinitionResult {
  id: string;
  name: string;
  description: string;
  objectiveType: string;
  target: bigint;
  timeLimitSeconds: bigint;
  bronzeThreshold: bigint;
  silverThreshold: bigint;
  goldThreshold: bigint;
}

export interface ChallengeMedalResult {
  challengeId: string;
  medal: string; // 'none' | 'bronze' | 'silver' | 'gold'
}

export interface SubmitChallengeResultPayload {
  challengeId: string;
  score: number;
  medal: string;
  completionPct: number;
  timeUsed: number;
}

// ─── Daily Challenge ──────────────────────────────────────────────────────────

export interface DailyChallengeResult {
  id: string;
  name: string;
  description: string;
  objectiveType: string;
  target: bigint;
  reward: string;
}

export interface DailyChallengeStatusResult {
  challengeId: string;
  completed: boolean;
  currentValue: bigint;
  completedAt: bigint | null;
}

export interface SubmitDailyChallengePayload {
  challengeId: string;
  score: number;
  completed: boolean;
}

// ─── Player Profile & Badges ──────────────────────────────────────────────────

export interface PlayerProfileResult {
  displayName: string | null;
  totalDucksHit: bigint;
  totalGoldenHit: bigint;
  bestClassicScore: bigint;
  bestSurvivalWave: bigint;
  totalGamesPlayed: bigint;
  bestCombo: bigint;
  dailyChallengesCompleted: bigint;
  challengeGoldMedals: bigint;
}

export interface PlayerBadgesResult {
  id: string;
  name: string;
  description: string;
  unlockedAt: bigint | null;
}

export interface UnlockAchievementsResult {
  newlyUnlocked: string[];
}

// ─── Extended backend interface ───────────────────────────────────────────────

export interface extendedBackendInterface {
  // Survival
  getSurvivalLeaderboard(): Promise<SurvivalLeaderboardEntry[]>;
  getSurvivalPersonalBest(): Promise<SurvivalScoreEntry | null>;
  submitSurvivalScore(
    waveNumber: bigint,
    ducksHit: bigint,
    score: bigint,
  ): Promise<SubmitScoreResult>;

  // Challenge
  getChallengeDefinitions(): Promise<ChallengeDefinitionResult[]>;
  submitChallengeResult(
    challengeId: string,
    score: bigint,
    medal: string,
  ): Promise<SubmitScoreResult>;
  getChallengeMedals(): Promise<ChallengeMedalResult[]>;

  // Daily
  getDailyChallenge(): Promise<DailyChallengeResult | null>;
  submitDailyChallenge(
    challengeId: string,
    score: bigint,
    completed: boolean,
  ): Promise<SubmitScoreResult>;
  getDailyChallengeStatus(): Promise<DailyChallengeStatusResult | null>;
  getDailyChallengeHistory(): Promise<DailyChallengeStatusResult[]>;

  // Profile
  getPlayerProfile(): Promise<PlayerProfileResult | null>;
  getPlayerBadges(): Promise<PlayerBadgesResult[]>;
  checkAndUnlockAchievements(): Promise<UnlockAchievementsResult>;
}
