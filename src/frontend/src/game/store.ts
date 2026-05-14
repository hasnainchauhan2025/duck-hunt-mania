import { create } from "zustand";
import type {
  BadgeId,
  ChallengeProgress,
  DailyChallengeProgress,
  GameMode,
  GamePhase,
  GameState,
  SurvivalGameState,
} from "./types";

interface GameStore {
  phase: GamePhase;
  score: number;
  duckHits: number;
  misses: number;
  peakCombo: number;
  currentCombo: number;
  hitStreak: number;
  timeLeft: number;
  isMuted: boolean;
  lastFinalScore: {
    score: number;
    duckHits: number;
    misses: number;
    peakCombo: number;
  } | null;

  // ─── Multi-mode state ────────────────────────────────────────────────────────
  currentMode: GameMode;
  survivalState: SurvivalGameState | null;
  challengeId: string | null;
  challengeProgress: ChallengeProgress | null;
  dailyChallengeProgress: DailyChallengeProgress | null;
  newlyUnlockedBadges: BadgeId[];

  // Actions
  setPhase: (phase: GamePhase) => void;
  applyGameState: (state: GameState) => void;
  setMuted: (muted: boolean) => void;
  resetGame: () => void;
  setLastFinalScore: (
    s: {
      score: number;
      duckHits: number;
      misses: number;
      peakCombo: number;
    } | null,
  ) => void;

  // Multi-mode actions
  setGameMode: (mode: GameMode) => void;
  setSurvivalState: (state: SurvivalGameState | null) => void;
  setChallengeId: (id: string | null) => void;
  setChallengeProgress: (progress: ChallengeProgress | null) => void;
  setDailyProgress: (progress: DailyChallengeProgress | null) => void;
  addUnlockedBadge: (badgeId: BadgeId) => void;
  clearUnlockedBadges: () => void;
}

const INITIAL_STATE = {
  phase: "start" as GamePhase,
  score: 0,
  duckHits: 0,
  misses: 0,
  peakCombo: 0,
  currentCombo: 0,
  hitStreak: 0,
  timeLeft: 60,
  isMuted: false,
  lastFinalScore: null as null,
  currentMode: "classic" as GameMode,
  survivalState: null as SurvivalGameState | null,
  challengeId: null as string | null,
  challengeProgress: null as ChallengeProgress | null,
  dailyChallengeProgress: null as DailyChallengeProgress | null,
  newlyUnlockedBadges: [] as BadgeId[],
};

export const useGameStore = create<GameStore>((set) => ({
  ...INITIAL_STATE,

  setPhase: (phase) => set({ phase }),

  applyGameState: (state: GameState) =>
    set({
      phase: state.phase,
      score: state.score,
      duckHits: state.duckHits,
      misses: state.misses,
      peakCombo: state.peakCombo,
      currentCombo: state.currentCombo,
      hitStreak: state.hitStreak,
      timeLeft: state.timeLeft,
      isMuted: state.isMuted,
    }),

  setMuted: (muted) => set({ isMuted: muted }),

  resetGame: () => set({ ...INITIAL_STATE }),

  setLastFinalScore: (s) => set({ lastFinalScore: s }),

  // Multi-mode actions
  setGameMode: (mode) => set({ currentMode: mode }),
  setSurvivalState: (state) => set({ survivalState: state }),
  setChallengeId: (id) => set({ challengeId: id }),
  setChallengeProgress: (progress) => set({ challengeProgress: progress }),
  setDailyProgress: (progress) => set({ dailyChallengeProgress: progress }),
  addUnlockedBadge: (badgeId) =>
    set((state) => ({
      newlyUnlockedBadges: state.newlyUnlockedBadges.includes(badgeId)
        ? state.newlyUnlockedBadges
        : [...state.newlyUnlockedBadges, badgeId],
    })),
  clearUnlockedBadges: () => set({ newlyUnlockedBadges: [] }),
}));
