import type { Duck, HitResult } from "./types";

/**
 * Circular hit detection for a click/tap at (cx, cy) against a duck's bounding box.
 * We use an enlarged hit radius to make the game feel responsive and fun.
 */
export function detectHit(cx: number, cy: number, ducks: Duck[]): HitResult {
  // Sort by priority: golden > fast > regular (prefer golden on overlap)
  const priority: Record<string, number> = { golden: 3, fast: 2, regular: 1 };
  const sorted = [...ducks]
    .filter((d) => d.state === "flying")
    .sort((a, b) => (priority[b.type] ?? 0) - (priority[a.type] ?? 0));

  for (const duck of sorted) {
    const cx2 = duck.x + duck.width / 2;
    const cy2 = duck.y + duck.height / 2;
    const radius = Math.max(duck.width, duck.height) * 0.55; // generous hit area
    const dist = Math.hypot(cx - cx2, cy - cy2);
    if (dist <= radius) {
      return { hit: true, duckId: duck.id, points: duck.points };
    }
  }

  return { hit: false, duckId: null, points: 0 };
}

/**
 * Check whether a duck is fully outside the canvas bounds.
 */
export function isOutOfBounds(
  duck: Duck,
  canvasWidth: number,
  canvasHeight: number,
): boolean {
  return (
    duck.x + duck.width < -20 ||
    duck.x > canvasWidth + 20 ||
    duck.y > canvasHeight + 20
  );
}
