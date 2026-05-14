# Design Brief: Duck Hunt Mania

## Purpose & Tone
Family-friendly arcade shooting gallery game with playful maximalism. Bright, bold, cartoonish aesthetic celebrating vibrant colors and satisfying gameplay feedback.

## Palette (OKLCH)

| Token                 | Light           | Dark             | Purpose                              |
| --------------------- | --------------- | ---------------- | ------------------------------------ |
| `--primary`           | 0.65 0.19 257   | 0.72 0.18 257    | Sky blue — buttons, headers, UI      |
| `--secondary`         | 0.85 0.18 92    | 0.88 0.17 92     | Sunshine yellow — accents, scoring   |
| `--accent`            | 0.55 0.28 28    | 0.6 0.26 28      | Vibrant red — danger, active states  |
| `--background`        | 0.98 0 0        | 0.12 0 0         | Canvas container, page background    |
| `--foreground`        | 0.15 0 0        | 0.95 0 0         | Text, primary content                |
| `--card`              | 0.96 0 0        | 0.16 0 0         | HUD cards, modal backgrounds         |
| `--muted`             | 0.9 0 0         | 0.2 0 0          | Disabled states, secondary text      |
| `--border`            | 0.88 0 0        | 0.24 0 0         | Dividers, card outlines              |

Chart tokens: `--chart-1` (sky blue), `--chart-2` (yellow), `--chart-3` (grass green), `--chart-4` (red), `--chart-5` (purple)

## Typography
**Display:** Bricolage Grotesque — bold, playful, modern. Score display, UI headers, large CTAs. Font weight 600–900.
**Body:** General Sans — clean, friendly. Labels, menu text, descriptions. Font weight 400–600.
**Mono:** JetBrains Mono — timer, combo counter, game state numbers. Font weight 500–700.

## Shape & Spacing
**Radius:** 10px (md), 14px (lg) — soft cartoonish feel without extreme rounding.
**Spacing:** 8px grid. Compact HUD (gap: 8–12px), spacious menu screens (gap: 16–24px).
**Density:** HUD overlay: high (tight components). Menu/leaderboard: medium (breathing room).

## Structural Zones

| Zone          | Treatment                                                       |
| ------------- | --------------------------------------------------------------- |
| **Canvas**    | Full-viewport game rendering area (CSS background or div)       |
| **HUD**       | Semi-transparent dark overlay (`rgba(21,21,21,0.85)`, blur 4px) |
| **Score/Time**| Monospace font, bright yellow text on dark HUD bg               |
| **Menu**      | Bright white/card bg with sky blue borders and buttons          |
| **Leaderboard**| Card-based list with yellow rank highlights                     |
| **Settings**  | Modal dialog with primary color accent                          |

## Component Patterns
- **Buttons:** `.game-button` utility — bold font, rounded, primary/secondary/accent states. Min height 48px (touch-friendly).
- **Labels:** `.game-label` utility — monospace, semibold, uppercase tracking. HUD state display.
- **Cards:** `.shadow-subtle` on light theme, `.shadow-elevated` on hover.
- **HUD overlay:** `.hud-overlay` utility — dark semi-transparent with blur backdrop.

## Motion & Feedback
- **Transitions:** Smooth easing (cubic-bezier 0.4, 0, 0.2, 1) for 300ms on interactive elements.
- **Hit feedback:** Yellow screen flash + feather particle burst (Canvas-based animation).
- **Combo counter:** Red highlight with scale-up animation on kill.
- **Menu slides:** Cards fade in / slide up on game load.

## Anti-Pattern
No neon glows, no rainbow palettes, no excessive blur. Maintain canvas game visibility — HUD blurs minimally, card overlays use solid semi-transparent bg + text contrast.

## Differentiation
Game UI is an **overlay on Canvas**, not traditional app layout. HUD feels integrated with gameplay; menus are distinct, intentional interruptions. Color palette directly reflects game world (sky blue, grass green) while UI accents (red, yellow) highlight actionable states.

## Constraints
- **Contrast:** AA+ for all text on all backgrounds (light + dark mode).
- **Performance:** CSS-only transitions; Canvas animations use `requestAnimationFrame`.
- **Accessibility:** Clickable targets min 44px × 44px (touch). Color + icon/text for all states.
- **Responsive:** 60 FPS gameplay, smooth across desktop/mobile viewports.
