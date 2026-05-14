import type { CanvasSize, Duck, DuckType, FlightPattern } from "./types";

let duckIdCounter = 0;

// ─── Duck config ──────────────────────────────────────────────────────────────

export const DUCK_CONFIG: Record<
  DuckType,
  {
    points: number;
    speedMult: number;
    color: string;
    accentColor: string;
    size: number;
  }
> = {
  regular: {
    points: 10,
    speedMult: 1.0,
    color: "#4a7c3f",
    accentColor: "#8bc34a",
    size: 52,
  },
  fast: {
    points: 25,
    speedMult: 1.7,
    color: "#6b3fa0",
    accentColor: "#ce93d8",
    size: 44,
  },
  golden: {
    points: 50,
    speedMult: 1.3,
    color: "#f9a825",
    accentColor: "#fff176",
    size: 56,
  },
};

const BASE_SPEED = 110; // px/s at 800px wide canvas

// ─── Spawn ────────────────────────────────────────────────────────────────────

export function spawnDuck(
  canvasWidth: number,
  canvasHeight: number,
  now: number,
  speedMultiplier = 1.0,
): Duck {
  const rand = Math.random();
  const type: DuckType =
    rand < 0.6 ? "regular" : rand < 0.85 ? "fast" : "golden";
  const pattern: FlightPattern = Math.random() < 0.5 ? "straight" : "zigzag";
  const cfg = DUCK_CONFIG[type];

  const direction: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
  const speedScale = canvasWidth / 800;
  const speed =
    BASE_SPEED *
    cfg.speedMult *
    speedScale *
    speedMultiplier *
    (0.85 + Math.random() * 0.3);

  // Y zone: upper 60% of sky area (top 65% of canvas)
  const minY = canvasHeight * 0.06;
  const maxY = canvasHeight * 0.6;
  const y = minY + Math.random() * (maxY - minY);

  const startX = direction === 1 ? -cfg.size - 10 : canvasWidth + cfg.size + 10;

  return {
    id: `d${++duckIdCounter}`,
    type,
    state: "flying",
    x: startX,
    y,
    vx: speed * direction,
    vy: 0,
    width: cfg.size,
    height: cfg.size * 0.72,
    flightPattern: pattern,
    zigzagOffset: Math.random() * Math.PI * 2,
    zigzagAmplitude: 30 + Math.random() * 40,
    zigzagFrequency: 1.2 + Math.random() * 1.0,
    spawnTime: now,
    hitTime: 0,
    fallVy: 0,
    frameIndex: 0,
    frameTimer: 0,
    direction,
    baseY: y,
    points: cfg.points,
  };
}

// ─── Update ───────────────────────────────────────────────────────────────────

const WING_FRAME_INTERVAL = 120; // ms per wing frame
const FALL_GRAVITY = 480; // px/s²
const HIT_HANG_TIME = 200; // ms before falling starts
// FALL_PHASE_DURATION: duck transitions to dead state after 1200ms falling

export function updateDuck(
  duck: Duck,
  dt: number,
  now: number,
  canvasHeight: number,
): Duck {
  const dtSec = dt / 1000;

  if (duck.state === "flying") {
    // Position update
    const elapsed = (now - duck.spawnTime) / 1000;
    let newY = duck.baseY;
    if (duck.flightPattern === "zigzag") {
      newY =
        duck.baseY +
        Math.sin(
          elapsed * duck.zigzagFrequency * Math.PI * 2 + duck.zigzagOffset,
        ) *
          duck.zigzagAmplitude;
    }
    const newX = duck.x + duck.vx * dtSec;

    // Wing animation
    const newFrameTimer = duck.frameTimer + dt;
    const newFrameIndex = Math.floor(newFrameTimer / WING_FRAME_INTERVAL) % 3;

    return {
      ...duck,
      x: newX,
      y: newY,
      frameIndex: newFrameIndex,
      frameTimer: newFrameTimer % (WING_FRAME_INTERVAL * 3),
    };
  }

  if (duck.state === "hit") {
    const timeSinceHit = now - duck.hitTime;
    if (timeSinceHit >= HIT_HANG_TIME) {
      return { ...duck, state: "falling", fallVy: 60 };
    }
    return duck;
  }

  if (duck.state === "falling") {
    const newFallVy = duck.fallVy + FALL_GRAVITY * dtSec;
    const newY = duck.y + newFallVy * dtSec;
    if (newY > canvasHeight + 60) {
      return { ...duck, state: "dead", y: newY, fallVy: newFallVy };
    }
    return { ...duck, y: newY, fallVy: newFallVy };
  }

  return duck;
}

export function hitDuck(duck: Duck, now: number): Duck {
  return { ...duck, state: "hit", hitTime: now };
}

// ─── Draw ─────────────────────────────────────────────────────────────────────

const WING_ANGLES = [0.3, -0.2, 0.5]; // radians for 3 wing frames

export function renderDuck(ctx: CanvasRenderingContext2D, duck: Duck): void {
  if (duck.state === "dead") return;

  ctx.save();
  ctx.translate(duck.x + duck.width / 2, duck.y + duck.height / 2);

  if (duck.direction === -1) {
    ctx.scale(-1, 1);
  }

  const cfg = DUCK_CONFIG[duck.type];
  const w = duck.width;
  const h = duck.height;

  // Spin when falling
  if (duck.state === "falling") {
    const spin = ((Date.now() - duck.hitTime) / 300) * Math.PI * 2;
    ctx.rotate(spin);
    ctx.globalAlpha = 0.85;
  }

  // Glow for golden duck
  if (duck.type === "golden") {
    ctx.shadowColor = "#ffd700";
    ctx.shadowBlur = 18;
  }

  // ── Body ──────────────────────────────────────────────────────────────────
  ctx.fillStyle = cfg.color;
  ctx.beginPath();
  ctx.ellipse(0, h * 0.05, w * 0.38, h * 0.32, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing
  const wingAngle = WING_ANGLES[duck.frameIndex] ?? 0;
  ctx.save();
  ctx.rotate(-wingAngle);
  ctx.fillStyle = cfg.accentColor;
  ctx.beginPath();
  ctx.ellipse(-w * 0.04, -h * 0.05, w * 0.26, h * 0.2, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Head
  ctx.fillStyle = cfg.color;
  ctx.beginPath();
  ctx.arc(w * 0.28, -h * 0.18, h * 0.22, 0, Math.PI * 2);
  ctx.fill();

  // Eye
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(w * 0.35, -h * 0.24, h * 0.075, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1a1a2e";
  ctx.beginPath();
  ctx.arc(w * 0.37, -h * 0.23, h * 0.045, 0, Math.PI * 2);
  ctx.fill();

  // Beak
  ctx.fillStyle = "#ff8f00";
  ctx.beginPath();
  ctx.moveTo(w * 0.46, -h * 0.17);
  ctx.lineTo(w * 0.58, -h * 0.14);
  ctx.lineTo(w * 0.46, -h * 0.11);
  ctx.closePath();
  ctx.fill();

  // Head accent (green strip for regular)
  if (duck.type === "regular") {
    ctx.fillStyle = "#1a6b2e";
    ctx.beginPath();
    ctx.arc(w * 0.28, -h * 0.2, h * 0.12, 0, Math.PI * 2);
    ctx.fill();
  }

  // Golden shimmer
  if (duck.type === "golden") {
    ctx.fillStyle = "rgba(255,215,0,0.3)";
    ctx.beginPath();
    ctx.ellipse(0, h * 0.05, w * 0.42, h * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Type label above duck (small number badge showing points)
  ctx.shadowBlur = 0;
  if (duck.type !== "regular") {
    ctx.font = `bold ${Math.round(h * 0.38)}px "JetBrains Mono", monospace`;
    ctx.textAlign = "center";
    ctx.fillStyle = duck.type === "golden" ? "#ffd700" : "#ce93d8";
    ctx.strokeStyle = "rgba(0,0,0,0.7)";
    ctx.lineWidth = 2;
    ctx.strokeText(`${duck.points}`, 0, -h * 0.52);
    ctx.fillText(`${duck.points}`, 0, -h * 0.52);
  }

  ctx.restore();
}
