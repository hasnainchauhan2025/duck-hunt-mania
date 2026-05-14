import type { BackgroundState, CanvasSize } from "./types";

// Cloud data — positions stored as fractions of canvas width/height
export function createBackgroundState(): BackgroundState {
  const clouds = [
    // Far clouds (slow)
    { x: 0.05, y: 0.08, width: 140, height: 50, speed: 0.3, opacity: 0.7 },
    { x: 0.3, y: 0.12, width: 100, height: 40, speed: 0.25, opacity: 0.6 },
    { x: 0.65, y: 0.07, width: 160, height: 55, speed: 0.28, opacity: 0.65 },
    { x: 0.85, y: 0.14, width: 90, height: 35, speed: 0.22, opacity: 0.55 },
    // Mid clouds (medium)
    { x: 0.15, y: 0.22, width: 180, height: 65, speed: 0.5, opacity: 0.85 },
    { x: 0.5, y: 0.18, width: 150, height: 55, speed: 0.45, opacity: 0.8 },
    { x: 0.78, y: 0.25, width: 130, height: 50, speed: 0.48, opacity: 0.75 },
  ];
  return { cloudOffset: 0, clouds };
}

export function updateBackground(
  state: BackgroundState,
  dt: number,
  _canvasWidth: number,
): BackgroundState {
  const dtSec = dt / 1000;
  const newOffset = state.cloudOffset + dtSec * 12; // base scroll speed px/s
  return { ...state, cloudOffset: newOffset };
}

export function renderBackground(
  ctx: CanvasRenderingContext2D,
  state: BackgroundState,
  canvas: CanvasSize,
): void {
  const { width, height } = canvas;

  // ── Sky gradient ──────────────────────────────────────────────────────────
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height * 0.7);
  skyGrad.addColorStop(0, "#4fc3f7");
  skyGrad.addColorStop(0.6, "#b3e5fc");
  skyGrad.addColorStop(1, "#e1f5fe");
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height * 0.75);

  // ── Ground gradient ───────────────────────────────────────────────────────
  const groundGrad = ctx.createLinearGradient(0, height * 0.72, 0, height);
  groundGrad.addColorStop(0, "#66bb6a");
  groundGrad.addColorStop(0.3, "#43a047");
  groundGrad.addColorStop(1, "#2e7d32");
  ctx.fillStyle = groundGrad;
  ctx.fillRect(0, height * 0.72, width, height * 0.28);

  // Ground edge highlight
  ctx.fillStyle = "#81c784";
  ctx.fillRect(0, height * 0.72, width, 8);

  // ── Clouds ────────────────────────────────────────────────────────────────
  for (const cloud of state.clouds) {
    const scrolled =
      (state.cloudOffset * cloud.speed) % (width + cloud.width * 2);
    const x =
      ((cloud.x * width - scrolled + width * 3) % (width + cloud.width * 2)) -
      cloud.width;
    const y = cloud.y * height;
    drawCloud(ctx, x, y, cloud.width, cloud.height, cloud.opacity);
  }

  // ── Far trees ─────────────────────────────────────────────────────────────
  const farTreePositions = [
    0.0, 0.12, 0.24, 0.35, 0.48, 0.58, 0.7, 0.82, 0.92, 1.0,
  ];
  for (const fx of farTreePositions) {
    drawTree(
      ctx,
      fx * width,
      height * 0.68,
      50 + Math.sin(fx * 17) * 10,
      70 + Math.sin(fx * 13) * 15,
      "#388e3c",
      "#2e7d32",
    );
  }

  // ── Near trees ────────────────────────────────────────────────────────────
  const nearTreePositions = [0.0, 0.18, 0.38, 0.62, 0.82, 1.0];
  for (const fx of nearTreePositions) {
    drawTree(
      ctx,
      fx * width,
      height * 0.74,
      70 + Math.sin(fx * 11) * 15,
      100 + Math.sin(fx * 7) * 20,
      "#43a047",
      "#1b5e20",
    );
  }
}

function drawCloud(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  opacity: number,
): void {
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.fillStyle = "#ffffff";
  ctx.shadowColor = "rgba(100,160,220,0.3)";
  ctx.shadowBlur = 8;

  // Build cloud from overlapping circles
  const circles = [
    { ox: 0.5, oy: 0.3, r: 0.3 },
    { ox: 0.3, oy: 0.45, r: 0.25 },
    { ox: 0.7, oy: 0.42, r: 0.28 },
    { ox: 0.15, oy: 0.6, r: 0.2 },
    { ox: 0.85, oy: 0.58, r: 0.18 },
    { ox: 0.5, oy: 0.65, r: 0.22 },
  ];
  for (const c of circles) {
    ctx.beginPath();
    ctx.arc(x + c.ox * w, y + c.oy * h, c.r * w, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  trunkW: number,
  canopyH: number,
  canopyColor: string,
  shadowColor: string,
): void {
  // Trunk
  ctx.fillStyle = "#5d4037";
  ctx.fillRect(
    x - trunkW * 0.1,
    baseY - canopyH * 0.25,
    trunkW * 0.2,
    canopyH * 0.3,
  );

  // Canopy shadow
  ctx.fillStyle = shadowColor;
  ctx.beginPath();
  ctx.arc(x, baseY - canopyH * 0.45, trunkW * 0.58, 0, Math.PI * 2);
  ctx.fill();

  // Canopy
  ctx.fillStyle = canopyColor;
  ctx.beginPath();
  ctx.arc(x, baseY - canopyH * 0.5, trunkW * 0.5, 0, Math.PI * 2);
  ctx.fill();

  // Highlight
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.beginPath();
  ctx.arc(
    x - trunkW * 0.15,
    baseY - canopyH * 0.58,
    trunkW * 0.22,
    0,
    Math.PI * 2,
  );
  ctx.fill();
}
