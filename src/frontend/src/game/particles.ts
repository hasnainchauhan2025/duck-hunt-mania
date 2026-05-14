import type { Particle, ParticleType } from "./types";

let particleIdCounter = 0;
function newId(): string {
  return `p${++particleIdCounter}`;
}

// ─── Feather burst on duck hit ────────────────────────────────────────────────

const FEATHER_COLORS: Record<string, string[]> = {
  regular: ["#8B6914", "#c8a04e", "#d4b56a", "#5a3e12"],
  fast: ["#6b3fa0", "#9b5de5", "#c77dff", "#e2b4ff"],
  golden: ["#ffd700", "#ffb400", "#ff8c00", "#ffe066"],
};

export function spawnFeatherBurst(
  x: number,
  y: number,
  duckType: string,
): Particle[] {
  const colors = FEATHER_COLORS[duckType] ?? FEATHER_COLORS.regular;
  return Array.from({ length: 12 }, () => {
    const angle = Math.random() * Math.PI * 2;
    const speed = 120 + Math.random() * 200;
    return {
      id: newId(),
      type: "feather" as ParticleType,
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 60,
      life: 1,
      maxLife: 700 + Math.random() * 400,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: 6 + Math.random() * 8,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 8,
      alpha: 1,
    };
  });
}

// ─── Hit spark ────────────────────────────────────────────────────────────────

export function spawnHitSpark(x: number, y: number): Particle[] {
  return Array.from({ length: 6 }, () => {
    const angle = Math.random() * Math.PI * 2;
    const speed = 80 + Math.random() * 120;
    return {
      id: newId(),
      type: "hitSpark" as ParticleType,
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      maxLife: 300,
      color: "#fff",
      size: 3 + Math.random() * 5,
      rotation: 0,
      rotationSpeed: 0,
      alpha: 1,
    };
  });
}

// ─── Muzzle flash ─────────────────────────────────────────────────────────────

export function spawnMuzzleFlash(x: number, y: number): Particle[] {
  return Array.from({ length: 4 }, (_, i) => ({
    id: newId(),
    type: "muzzleFlash" as ParticleType,
    x: x + (Math.random() - 0.5) * 10,
    y: y + (Math.random() - 0.5) * 10,
    vx: (Math.random() - 0.5) * 40,
    vy: (Math.random() - 0.5) * 40,
    life: 1,
    maxLife: 120 + i * 20,
    color: i % 2 === 0 ? "#ffe566" : "#ff9500",
    size: 8 + Math.random() * 12,
    rotation: 0,
    rotationSpeed: 0,
    alpha: 0.9,
  }));
}

// ─── Score popup ──────────────────────────────────────────────────────────────

export function spawnScorePopup(
  x: number,
  y: number,
  points: number,
  combo: number,
): Particle[] {
  const text = combo > 1 ? `+${points} x${combo}` : `+${points}`;
  return [
    {
      id: newId(),
      type: "scorePopup" as ParticleType,
      x,
      y: y - 20,
      vx: (Math.random() - 0.5) * 40,
      vy: -80,
      life: 1,
      maxLife: 1000,
      color: combo >= 3 ? "#ffd700" : "#ffffff",
      size: combo >= 5 ? 24 : combo >= 3 ? 20 : 16,
      rotation: 0,
      rotationSpeed: 0,
      text,
      alpha: 1,
    },
  ];
}

// ─── Bullet tracer ────────────────────────────────────────────────────────────

export function spawnBulletTracer(
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
): Particle[] {
  // Spawn 3 intermediate particles along the line
  return Array.from({ length: 3 }, (_, i) => {
    const t = (i + 1) / 4;
    return {
      id: newId(),
      type: "bulletTracer" as ParticleType,
      x: fromX + (toX - fromX) * t,
      y: fromY + (toY - fromY) * t,
      vx: 0,
      vy: 0,
      life: 1,
      maxLife: 80,
      color: "rgba(255, 255, 200, 0.8)",
      size: 3,
      rotation: 0,
      rotationSpeed: 0,
      alpha: 0.8,
    };
  });
}

// ─── Update particles ─────────────────────────────────────────────────────────

const GRAVITY = 200; // px/s²

export function updateParticles(particles: Particle[], dt: number): Particle[] {
  const dtSec = dt / 1000;
  return particles
    .map((p) => {
      const elapsed = (1 - p.life) * p.maxLife + dt;
      const newLife = 1 - elapsed / p.maxLife;
      const vy = p.type === "feather" ? p.vy + GRAVITY * dtSec : p.vy;
      return {
        ...p,
        x: p.x + p.vx * dtSec,
        y: p.y + vy * dtSec,
        vy,
        rotation: p.rotation + p.rotationSpeed * dtSec,
        life: newLife,
        alpha: newLife,
      };
    })
    .filter((p) => p.life > 0);
}

// ─── Render particles ─────────────────────────────────────────────────────────

export function renderParticles(
  ctx: CanvasRenderingContext2D,
  particles: Particle[],
): void {
  for (const p of particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.alpha);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);

    if (p.type === "scorePopup" && p.text) {
      ctx.font = `bold ${p.size}px "JetBrains Mono", monospace`;
      ctx.fillStyle = p.color;
      ctx.strokeStyle = "rgba(0,0,0,0.7)";
      ctx.lineWidth = 3;
      ctx.textAlign = "center";
      ctx.strokeText(p.text, 0, 0);
      ctx.fillText(p.text, 0, 0);
    } else if (p.type === "feather") {
      // Feather shape: elongated oval
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size * 0.35, p.size, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.type === "hitSpark") {
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.type === "muzzleFlash") {
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // bulletTracer / default
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}
