import { audioManager } from "./audio";
import {
  createBackgroundState,
  renderBackground,
  updateBackground,
} from "./background";
import { detectHit, isOutOfBounds } from "./collision";
import { hitDuck, renderDuck, spawnDuck, updateDuck } from "./duck";
import {
  renderParticles,
  spawnBulletTracer,
  spawnFeatherBurst,
  spawnHitSpark,
  spawnMuzzleFlash,
  spawnScorePopup,
  updateParticles,
} from "./particles";
import type {
  CanvasSize,
  ChallengeDefinition,
  ChallengeProgress,
  GameState,
  SurvivalGameState,
} from "./types";

// ─── Constants ────────────────────────────────────────────────────────────────

const TOTAL_TIME = 60; // seconds
const MAX_DUCKS = 8;
const MIN_DUCKS = 4;
const SPAWN_INTERVAL_BASE = 1200; // ms
const SURVIVAL_LIVES_START = 3;
const SURVIVAL_DUCKS_PER_WAVE = 10;
const SURVIVAL_SPAWN_ESCALATION = 0.15; // +15% faster per wave
const SURVIVAL_SPEED_ESCALATION = 0.1; // +10% faster per wave
// Combo thresholds → multipliers: 3=2x, 5=3x, 10+=5x

function getComboMultiplier(combo: number): number {
  if (combo >= 10) return 5;
  if (combo >= 5) return 3;
  if (combo >= 3) return 2;
  return 1;
}

// ─── Initial State ────────────────────────────────────────────────────────────

function createInitialState(
  isMuted: boolean,
  timeLimitSeconds?: number,
): GameState {
  const totalTime =
    timeLimitSeconds && timeLimitSeconds > 0 ? timeLimitSeconds : TOTAL_TIME;
  return {
    phase: "playing",
    score: 0,
    duckHits: 0,
    misses: 0,
    peakCombo: 1,
    currentCombo: 1,
    hitStreak: 0,
    timeLeft: totalTime,
    totalTime,
    ducks: [],
    particles: [],
    crosshairX: 0,
    crosshairY: 0,
    isMuted,
    lastSubmittedScore: null,
  };
}

// ─── Challenge Objective Tracker ──────────────────────────────────────────────

export interface ChallengeEngineConfig {
  definition: ChallengeDefinition;
  onProgressUpdate: (progress: ChallengeProgress) => void;
  onEarlyEnd?: () => void;
}

export class ChallengeObjectiveTracker {
  private def: ChallengeDefinition;
  private onProgress: (p: ChallengeProgress) => void;
  private onEarlyEnd?: () => void;
  private goldenStreak = 0;

  constructor(config: ChallengeEngineConfig) {
    this.def = config.definition;
    this.onProgress = config.onProgressUpdate;
    this.onEarlyEnd = config.onEarlyEnd;
  }

  private computeValue(state: GameState): number {
    switch (this.def.objectiveType) {
      case "shootCount":
        return state.duckHits;
      case "scoreTarget":
        return state.score;
      case "comboReach":
        return state.peakCombo;
      case "noDuckEscape":
        return state.duckHits;
      case "goldenStreak":
        return this.goldenStreak;
      default:
        return 0;
    }
  }

  private computePct(value: number): number {
    if (this.def.target <= 0) return 0;
    return Math.min(100, (value / this.def.target) * 100);
  }

  /** Called after each shot. Returns true if game should end early. */
  onShot(
    state: GameState,
    hitDuckType: string | null,
    isMiss: boolean,
  ): boolean {
    if (this.def.objectiveType === "goldenStreak") {
      if (hitDuckType === "golden") {
        this.goldenStreak += 1;
      } else {
        this.goldenStreak = 0;
      }
    }

    // noDuckEscape challenge ends immediately on first miss
    if (this.def.objectiveType === "noDuckEscape" && isMiss) {
      const value = this.computeValue(state);
      this.onProgress({
        currentValue: value,
        target: this.def.target,
        completionPct: this.computePct(value),
      });
      if (this.onEarlyEnd) this.onEarlyEnd();
      return true;
    }

    this.emitProgress(state);
    return false;
  }

  /** Called when a duck escapes off screen. Returns true if game should end early. */
  onDuckEscaped(state: GameState): boolean {
    if (this.def.objectiveType === "noDuckEscape") {
      const value = this.computeValue(state);
      this.onProgress({
        currentValue: value,
        target: this.def.target,
        completionPct: this.computePct(value),
      });
      if (this.onEarlyEnd) this.onEarlyEnd();
      return true;
    }
    return false;
  }

  private emitProgress(state: GameState): void {
    const value = this.computeValue(state);
    this.onProgress({
      currentValue: value,
      target: this.def.target,
      completionPct: this.computePct(value),
    });
  }

  getFinalProgress(state: GameState): ChallengeProgress {
    const value = this.computeValue(state);
    return {
      currentValue: value,
      target: this.def.target,
      completionPct: this.computePct(value),
    };
  }
}

// ─── Engine ───────────────────────────────────────────────────────────────────

export class GameEngine {
  private state: GameState;
  private bgState = createBackgroundState();
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private size: CanvasSize = { width: 800, height: 500 };
  private rafId = 0;
  private lastTime = 0;
  private spawnTimer = 0;
  private spawnInterval = SPAWN_INTERVAL_BASE;
  private timeAccumulator = 0; // ms since last second tick
  private onUpdate: (state: GameState) => void;
  private onGameOver: (state: GameState) => void;

  // Challenge mode
  private challengeTracker: ChallengeObjectiveTracker | null = null;
  private challengeTimeLimitSeconds = 0;

  // Survival mode
  private survivalMode = false;
  private survivalLives = SURVIVAL_LIVES_START;
  private survivalWave = 1;
  private survivalDucksDestroyedInWave = 0;
  private survivalSpeedMultiplier = 1.0;
  private onSurvivalUpdate: ((state: SurvivalGameState) => void) | null = null;

  constructor(
    canvas: HTMLCanvasElement,
    isMuted: boolean,
    onUpdate: (state: GameState) => void,
    onGameOver: (state: GameState) => void,
  ) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d")!;
    this.state = createInitialState(isMuted);
    this.onUpdate = onUpdate;
    this.onGameOver = onGameOver;
    this.resize();
  }

  /**
   * Attach a challenge objective tracker before calling start().
   * Pass timeLimitSeconds=0 for no time limit.
   */
  setChallengeTracker(
    tracker: ChallengeObjectiveTracker,
    timeLimitSeconds: number,
  ): void {
    this.challengeTracker = tracker;
    this.challengeTimeLimitSeconds = timeLimitSeconds;
  }

  clearChallengeTracker(): void {
    this.challengeTracker = null;
    this.challengeTimeLimitSeconds = 0;
  }

  /**
   * Configure survival mode before calling start().
   */
  setSurvivalMode(onSurvivalUpdate: (state: SurvivalGameState) => void): void {
    this.survivalMode = true;
    this.onSurvivalUpdate = onSurvivalUpdate;
  }

  clearSurvivalMode(): void {
    this.survivalMode = false;
    this.onSurvivalUpdate = null;
  }

  private emitSurvivalState(): void {
    if (this.onSurvivalUpdate) {
      this.onSurvivalUpdate({
        lives: this.survivalLives,
        waveNumber: this.survivalWave,
        escalationFactor: this.survivalSpeedMultiplier,
      });
    }
  }

  resize(): void {
    const rect = this.canvas.parentElement?.getBoundingClientRect() ?? {
      width: 800,
      height: 500,
    };
    const dpr = window.devicePixelRatio ?? 1;
    const w = Math.round(rect.width);
    const h = Math.round(rect.height);
    this.canvas.width = w * dpr;
    this.canvas.height = h * dpr;
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.size = { width: w, height: h };
  }

  start(_mode?: string): void {
    this.state = createInitialState(
      this.state.isMuted,
      this.challengeTimeLimitSeconds > 0
        ? this.challengeTimeLimitSeconds
        : undefined,
    );

    // Reset survival state
    if (this.survivalMode) {
      this.survivalLives = SURVIVAL_LIVES_START;
      this.survivalWave = 1;
      this.survivalDucksDestroyedInWave = 0;
      this.survivalSpeedMultiplier = 1.0;
      this.spawnInterval = SPAWN_INTERVAL_BASE;
      this.emitSurvivalState();
    }

    audioManager.resume();
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  pause(): void {
    if (this.state.phase === "playing") {
      this.state = { ...this.state, phase: "paused" };
      cancelAnimationFrame(this.rafId);
      this.onUpdate(this.state);
    }
  }

  resume(): void {
    if (this.state.phase === "paused") {
      this.state = { ...this.state, phase: "playing" };
      audioManager.resume();
      this.lastTime = performance.now();
      this.loop(this.lastTime);
    }
  }

  setMuted(muted: boolean): void {
    this.state = { ...this.state, isMuted: muted };
    audioManager.setMuted(muted);
  }

  updateCrosshair(x: number, y: number): void {
    this.state = { ...this.state, crosshairX: x, crosshairY: y };
  }

  shoot(x: number, y: number): void {
    if (this.state.phase !== "playing") return;
    audioManager.resume();
    audioManager.play("gunshot");

    const hitResult = detectHit(x, y, this.state.ducks);
    let newState = { ...this.state };

    // Muzzle flash at shoot position
    newState.particles = [...newState.particles, ...spawnMuzzleFlash(x, y)];

    let hitDuckType: string | null = null;
    let isMiss = false;

    if (hitResult.hit && hitResult.duckId) {
      const duckIndex = newState.ducks.findIndex(
        (d) => d.id === hitResult.duckId,
      );
      if (duckIndex !== -1) {
        const duck = newState.ducks[duckIndex];
        const now = performance.now();
        hitDuckType = duck.type;

        // Update combo
        const newStreak = newState.hitStreak + 1;
        const newCombo = getComboMultiplier(newStreak);
        const didComboUp = newCombo > newState.currentCombo;
        const points = hitResult.points * newCombo;

        // Bullet tracer
        const cx = duck.x + duck.width / 2;
        const cy = duck.y + duck.height / 2;
        newState.particles = [
          ...newState.particles,
          ...spawnBulletTracer(x, y, cx, cy),
          ...spawnFeatherBurst(cx, cy, duck.type),
          ...spawnHitSpark(cx, cy),
          ...spawnScorePopup(cx, cy - 20, points, newCombo),
        ];

        newState.ducks = newState.ducks.map((d, i) =>
          i === duckIndex ? hitDuck(d, now) : d,
        );
        newState.score += points;
        newState.duckHits += 1;
        newState.hitStreak = newStreak;
        newState.currentCombo = newCombo;
        newState.peakCombo = Math.max(newState.peakCombo, newCombo);

        audioManager.play("duckHit");
        if (didComboUp) audioManager.play("comboUp");

        // Golden duck grants +5s (only in non-survival modes with a timer)
        if (duck.type === "golden" && !this.survivalMode) {
          newState.timeLeft = Math.min(
            newState.timeLeft + 5,
            newState.totalTime + 30,
          );
        }

        // Survival: track wave progression
        if (this.survivalMode) {
          this.survivalDucksDestroyedInWave += 1;
          if (this.survivalDucksDestroyedInWave >= SURVIVAL_DUCKS_PER_WAVE) {
            this.survivalDucksDestroyedInWave = 0;
            this.survivalWave += 1;
            // Escalate: +15% faster spawn, +10% faster ducks
            this.survivalSpeedMultiplier *= 1 + SURVIVAL_SPEED_ESCALATION;
            this.spawnInterval =
              SPAWN_INTERVAL_BASE /
              (1 + SURVIVAL_SPAWN_ESCALATION * (this.survivalWave - 1));
            this.emitSurvivalState();
          }
        }
      }
    } else {
      isMiss = true;
      // Miss — break streak
      newState.hitStreak = 0;
      newState.currentCombo = 1;
      newState.misses += 1;
    }

    this.state = newState;

    // Challenge tracker: update progress, check for early end
    if (this.challengeTracker) {
      const shouldEnd = this.challengeTracker.onShot(
        this.state,
        hitDuckType,
        isMiss,
      );
      if (shouldEnd) {
        this.triggerGameOver();
        return;
      }
    }

    this.onUpdate(this.state);
  }

  stop(): void {
    cancelAnimationFrame(this.rafId);
  }

  getState(): GameState {
    return this.state;
  }

  /** Returns the final challenge progress snapshot, or null if not in challenge mode. */
  getChallengeProgress(): ChallengeProgress | null {
    if (!this.challengeTracker) return null;
    return this.challengeTracker.getFinalProgress(this.state);
  }

  private triggerGameOver(): void {
    this.state = { ...this.state, phase: "gameover" };
    cancelAnimationFrame(this.rafId);
    audioManager.play("gameOver");
    this.onGameOver(this.state);
  }

  private loop = (timestamp: number): void => {
    if (this.state.phase !== "playing") return;

    const dt = Math.min(timestamp - this.lastTime, 50); // cap at 50ms
    this.lastTime = timestamp;

    this.update(dt, timestamp);
    this.render();

    this.rafId = requestAnimationFrame(this.loop);
  };

  private update(dt: number, now: number): void {
    let state = { ...this.state };

    // ── Timer (classic / challenge — not survival) ──────────────────────
    if (!this.survivalMode) {
      this.timeAccumulator += dt;
      if (this.timeAccumulator >= 1000) {
        this.timeAccumulator -= 1000;
        state.timeLeft = Math.max(0, state.timeLeft - 1);
        if (state.timeLeft <= 5 && state.timeLeft > 0) {
          audioManager.play("countDown");
        }
        if (state.timeLeft <= 0) {
          state.phase = "gameover";
          this.state = state;
          audioManager.play("gameOver");
          cancelAnimationFrame(this.rafId);
          this.onGameOver(state);
          return;
        }
      }
    }

    // ── Background ────────────────────────────────────────────────────
    this.bgState = updateBackground(this.bgState, dt, this.size.width);

    // ── Spawn ducks ───────────────────────────────────────────────────
    const activeDucks = state.ducks.filter(
      (d) => d.state === "flying" || d.state === "hit",
    ).length;
    this.spawnTimer += dt;

    let targetDucks: number;
    let currentSpawnInterval: number;

    if (this.survivalMode) {
      // Survival: wave-based escalation, no time limit
      targetDucks = Math.min(
        MAX_DUCKS,
        MIN_DUCKS + Math.floor((this.survivalWave - 1) * 0.5),
      );
      currentSpawnInterval = this.spawnInterval;
    } else {
      // Adaptive spawn rate — get more aggressive as time decreases
      const timeProgress = 1 - state.timeLeft / state.totalTime;
      currentSpawnInterval = SPAWN_INTERVAL_BASE * (1 - timeProgress * 0.4);
      targetDucks =
        MIN_DUCKS + Math.floor(timeProgress * (MAX_DUCKS - MIN_DUCKS));
    }

    if (this.spawnTimer >= currentSpawnInterval && activeDucks < targetDucks) {
      this.spawnTimer = 0;
      const duck = spawnDuck(
        this.size.width,
        this.size.height,
        now,
        this.survivalMode ? this.survivalSpeedMultiplier : 1.0,
      );
      state.ducks = [...state.ducks, duck];
    }

    // ── Update ducks ───────────────────────────────────────────────────
    let challengeEndedByEscape = false;
    let survivalLifeLost = false;
    state.ducks = state.ducks
      .map((duck) => updateDuck(duck, dt, now, this.size.height))
      .filter((duck) => {
        if (duck.state === "dead") return false;
        if (
          duck.state === "flying" &&
          now - duck.spawnTime >= 500 &&
          isOutOfBounds(duck, this.size.width, this.size.height)
        ) {
          audioManager.play("duckEscape");
          // Notify challenge tracker of duck escape
          if (this.challengeTracker) {
            const shouldEnd = this.challengeTracker.onDuckEscaped(state);
            if (shouldEnd) challengeEndedByEscape = true;
          }
          // Survival: lose a life when duck escapes
          if (this.survivalMode) {
            survivalLifeLost = true;
          }
          return false;
        }
        return true;
      });

    // ── Particles ─────────────────────────────────────────────────────
    state.particles = updateParticles(state.particles, dt);

    this.state = state;
    this.onUpdate(state);

    if (challengeEndedByEscape) {
      this.triggerGameOver();
      return;
    }

    // Survival: handle life loss and game over
    if (survivalLifeLost && this.survivalMode) {
      this.survivalLives = Math.max(0, this.survivalLives - 1);
      this.emitSurvivalState();
      if (this.survivalLives <= 0) {
        this.triggerGameOver();
        return;
      }
    }
  }

  private render(): void {
    const { ctx, size } = this;
    ctx.clearRect(0, 0, size.width, size.height);

    // Background
    renderBackground(ctx, this.bgState, size);

    // Ducks
    for (const duck of this.state.ducks) {
      renderDuck(ctx, duck);
    }

    // Particles
    renderParticles(ctx, this.state.particles);

    // Crosshair
    this.renderCrosshair();
  }

  private renderCrosshair(): void {
    const { ctx, state } = this;
    const { crosshairX: x, crosshairY: y } = state;
    if (x === 0 && y === 0) return;

    const r = 20;
    const gap = 6;
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.9)";
    ctx.lineWidth = 2.5;
    ctx.shadowColor = "rgba(0,0,0,0.5)";
    ctx.shadowBlur = 4;

    // Circle
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();

    // Cross lines
    ctx.beginPath();
    ctx.moveTo(x - r - gap, y);
    ctx.lineTo(x - gap, y);
    ctx.moveTo(x + gap, y);
    ctx.lineTo(x + r + gap, y);
    ctx.moveTo(x, y - r - gap);
    ctx.lineTo(x, y - gap);
    ctx.moveTo(x, y + gap);
    ctx.lineTo(x, y + r + gap);
    ctx.stroke();

    // Center dot
    ctx.fillStyle = "rgba(255,100,100,0.9)";
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
