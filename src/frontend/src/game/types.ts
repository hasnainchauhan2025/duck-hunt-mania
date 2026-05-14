// ─── Duck Types ───────────────────────────────────────────────────────────────

export type DuckType = "regular" | "fast" | "golden";
export type DuckState = "flying" | "hit" | "falling" | "escaped" | "dead";
export type FlightPattern = "straight" | "zigzag";

export interface Duck {
  id: string;
  type: DuckType;
  state: DuckState;
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  flightPattern: FlightPattern;
  zigzagOffset: number; // phase offset for sine wave
  zigzagAmplitude: number;
  zigzagFrequency: number;
  spawnTime: number; // ms timestamp when spawned
  hitTime: number; // ms timestamp when hit (0 if not hit)
  fallVy: number; // velocity during fall
  frameIndex: number; // animation frame
  frameTimer: number; // time accumulator for animation
  direction: 1 | -1; // 1 = right, -1 = left
  baseY: number; // baseline Y for zigzag
  points: number; // score value
}

// ─── Particle Types ───────────────────────────────────────────────────────────

export type ParticleType =
  | "feather"
  | "muzzleFlash"
  | "bulletTracer"
  | "scorePopup"
  | "hitSpark";

export interface Particle {
  id: string;
  type: ParticleType;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number; // 0-1, decreases over time
  maxLife: number; // in ms
  color: string;
  size: number;
  rotation: number;
  rotationSpeed: number;
  text?: string; // for scorePopup
  alpha: number;
}

// ─── Game State ───────────────────────────────────────────────────────────────

export type GamePhase = "start" | "playing" | "paused" | "gameover";

export interface GameState {
  phase: GamePhase;
  score: number;
  duckHits: number;
  misses: number;
  peakCombo: number;
  currentCombo: number;
  hitStreak: number;
  timeLeft: number; // seconds
  totalTime: number; // seconds (60 for classic)
  ducks: Duck[];
  particles: Particle[];
  crosshairX: number;
  crosshairY: number;
  isMuted: boolean;
  lastSubmittedScore: number | null;
}

// ─── Engine ───────────────────────────────────────────────────────────────────

export interface EngineCallbacks {
  onStateUpdate: (state: GameState) => void;
  onGameOver: (finalState: GameState) => void;
}

export interface CanvasSize {
  width: number;
  height: number;
}

// ─── Background ───────────────────────────────────────────────────────────────

export interface CloudLayer {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number; // parallax speed multiplier
  opacity: number;
}

export interface BackgroundState {
  cloudOffset: number;
  clouds: CloudLayer[];
}

// ─── Audio ────────────────────────────────────────────────────────────────────

export type SoundType =
  | "gunshot"
  | "duckQuack"
  | "duckHit"
  | "duckEscape"
  | "comboUp"
  | "gameOver"
  | "countDown";

// ─── Collision ────────────────────────────────────────────────────────────────

export interface HitResult {
  hit: boolean;
  duckId: string | null;
  points: number;
}

// ─── Game Modes ───────────────────────────────────────────────────────────────

export type GameMode = "classic" | "survival" | "challenge" | "daily";

// ─── Survival Mode ────────────────────────────────────────────────────────────

export interface SurvivalGameState {
  lives: number; // remaining lives (start: 3)
  waveNumber: number; // current wave (starts at 1)
  escalationFactor: number; // speed/spawn multiplier (grows per wave)
}

// ─── Challenge Mode ───────────────────────────────────────────────────────────

export type ChallengeObjectiveType =
  | "shootCount" // hit N ducks total
  | "scoreTarget" // reach N points
  | "comboReach" // achieve combo of N
  | "noDuckEscape" // let 0 ducks escape
  | "goldenStreak"; // hit N golden ducks in a row

export interface ChallengeDefinition {
  id: string;
  name: string;
  description: string;
  objectiveType: ChallengeObjectiveType;
  target: number; // numeric goal
  timeLimitSeconds: number; // 0 = no limit
  bronzeThreshold: number;
  silverThreshold: number;
  goldThreshold: number;
}

export interface ChallengeProgress {
  currentValue: number;
  target: number;
  completionPct: number; // 0–100
}

export type MedalType = "none" | "bronze" | "silver" | "gold";

// ─── Daily Challenge ──────────────────────────────────────────────────────────

export interface DailyChallenge {
  id: string; // date-based e.g. "2026-04-10"
  name: string;
  description: string;
  objectiveType: ChallengeObjectiveType;
  target: number;
  reward: string; // description of reward e.g. "200 bonus points"
}

export interface DailyChallengeProgress {
  challengeId: string;
  currentValue: number;
  target: number;
  completionPct: number;
  completed: boolean;
}

// ─── Badges / Player Profile ─────────────────────────────────────────────────

export type BadgeId =
  | "first_duck"
  | "combo_master"
  | "golden_hunter"
  | "sharpshooter"
  | "survival_wave_5"
  | "survival_wave_10"
  | "challenge_bronze"
  | "challenge_gold"
  | "daily_streak_3"
  | "daily_streak_7"
  | "high_scorer"
  | "perfectionist";

export interface Badge {
  id: BadgeId;
  name: string;
  description: string;
  unlockedAt: number | null; // timestamp ms, null = locked
}

export interface PlayerStats {
  totalDucksHit: number;
  totalGoldenHit: number;
  bestClassicScore: number;
  bestSurvivalWave: number;
  totalGamesPlayed: number;
  bestCombo: number;
  dailyChallengesCompleted: number;
  challengeGoldMedals: number;
}

export interface PlayerProfile {
  displayName: string | null;
  stats: PlayerStats;
  badges: Badge[];
  challengeMedals: Record<string, MedalType>; // challengeId → medal
}
