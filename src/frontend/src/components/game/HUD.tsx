import {
  Heart,
  Maximize2,
  Minimize2,
  Pause,
  Volume2,
  VolumeX,
  Waves,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { RefObject } from "react";
import type { SurvivalGameState } from "../../game/types";
import { useFullscreen } from "../../hooks/useFullscreen";
import type { DailyChallengeResult } from "../../types/extendedBackend";

interface HUDProps {
  score: number;
  timeLeft: number;
  totalTime: number;
  duckHits: number;
  currentCombo: number;
  hitStreak: number;
  isMuted: boolean;
  onPause: () => void;
  onToggleMute: () => void;
  /** Present only in survival mode */
  survivalState?: SurvivalGameState | null;
  /** Present only in daily challenge mode */
  dailyChallenge?: DailyChallengeResult | null;
  dailyCurrentValue?: number;
  /** Ref to the game container for fullscreen targeting */
  containerRef?: RefObject<HTMLElement | null>;
}

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds)) return "--:--";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

export function getComboLabel(combo: number): string {
  if (combo >= 5) return "x5";
  if (combo >= 3) return "x3";
  if (combo >= 2) return "x2";
  return "";
}

export function getComboColor(combo: number): string {
  if (combo >= 5) return "#f97316";
  if (combo >= 3) return "#eab308";
  return "#dc2626";
}

const HUD_BTN =
  "w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-150 hover:scale-110 active:scale-95 pointer-events-auto flex-shrink-0";
const BTN_STYLE = {
  background: "rgba(10,15,30,0.92)",
  backdropFilter: "blur(8px)",
  border: "1px solid rgba(255,255,255,0.14)",
  color: "rgba(255,255,255,0.9)",
};

export default function HUD({
  score,
  timeLeft,
  duckHits,
  currentCombo,
  hitStreak,
  isMuted,
  onPause,
  onToggleMute,
  survivalState,
  dailyChallenge,
  dailyCurrentValue = 0,
  containerRef,
}: HUDProps) {
  const isSurvival = !!survivalState;
  const isDaily = !!dailyChallenge;
  const isLowTime = !isSurvival && timeLeft <= 10;
  const isComboActive = currentCombo >= 2;
  const comboLabel = getComboLabel(currentCombo);
  const comboColor = getComboColor(currentCombo);
  const lives = survivalState?.lives ?? 0;
  const dailyTarget = dailyChallenge ? Number(dailyChallenge.target) : 0;
  const dailyPct =
    dailyTarget > 0
      ? Math.min(100, Math.round((dailyCurrentValue / dailyTarget) * 100))
      : 0;
  const { isFullscreen, toggleFullscreen } = useFullscreen(containerRef);

  return (
    <>
      {/* ── Bottom Control Bar ─────────────────────────────────────────── */}
      <div
        className="game-bottom-bar"
        data-ocid="hud-bottom-bar"
        aria-live="polite"
      >
        {/* Left section: Score + Hits */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex flex-col leading-none">
            <span
              className="font-mono text-[10px] font-bold tracking-widest"
              style={{ color: "rgba(255,255,255,0.45)" }}
            >
              SCORE
            </span>
            <motion.span
              key={score}
              initial={{ scale: 1.15 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
              className="font-mono text-lg font-black leading-tight"
              style={{ color: "#fff" }}
              data-ocid="hud-score"
            >
              {score.toLocaleString()}
            </motion.span>
          </div>

          <div
            className="h-8 w-px"
            style={{ background: "rgba(255,255,255,0.12)" }}
          />

          {/* Survival: lives hearts */}
          {isSurvival ? (
            <motion.div
              key={lives}
              initial={{ scale: 1.2 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 500, damping: 20 }}
              className="flex items-center gap-1"
              data-ocid="hud-lives"
            >
              {(["l1", "l2", "l3"] as const).map((key, i) => (
                <Heart
                  key={key}
                  className="w-4 h-4"
                  style={{
                    color: i < lives ? "#ef4444" : "rgba(255,255,255,0.2)",
                    fill: i < lives ? "#ef4444" : "none",
                    transition: "color 0.2s, fill 0.2s",
                  }}
                />
              ))}
            </motion.div>
          ) : (
            <div className="flex flex-col leading-none">
              <span
                className="font-mono text-[10px] font-bold tracking-widest"
                style={{ color: "rgba(255,255,255,0.45)" }}
              >
                HITS
              </span>
              <span
                className="font-mono text-lg font-black leading-tight"
                style={{ color: "#86efac" }}
              >
                {duckHits}
              </span>
            </div>
          )}

          {/* Survival: wave badge */}
          {isSurvival && survivalState && (
            <>
              <div
                className="h-8 w-px"
                style={{ background: "rgba(255,255,255,0.12)" }}
              />
              <div
                className="flex items-center gap-1 px-2 py-0.5 rounded-lg"
                style={{
                  background: "rgba(139,92,246,0.2)",
                  border: "1px solid rgba(139,92,246,0.35)",
                }}
                data-ocid="hud-wave"
              >
                <Waves className="w-3.5 h-3.5" style={{ color: "#a78bfa" }} />
                <span
                  className="font-mono text-sm font-black"
                  style={{ color: "#a78bfa" }}
                >
                  W{survivalState.waveNumber}
                </span>
              </div>
            </>
          )}

          {/* Combo badge */}
          <AnimatePresence>
            {isComboActive && (
              <motion.div
                key={comboLabel}
                initial={{ scale: 1.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ type: "spring", stiffness: 500, damping: 18 }}
                className="rounded-md px-2 py-0.5 flex items-center"
                style={{ background: comboColor }}
                data-ocid="hud-combo"
              >
                <span className="font-mono text-sm font-black text-white">
                  COMBO {comboLabel}
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Daily progress inline */}
          {isDaily && dailyChallenge && (
            <>
              <div
                className="h-8 w-px"
                style={{ background: "rgba(255,255,255,0.12)" }}
              />
              <div
                className="flex items-center gap-1.5 px-2 py-0.5 rounded-lg"
                style={{
                  background: "rgba(6,182,212,0.15)",
                  border: "1px solid rgba(6,182,212,0.3)",
                }}
                data-ocid="hud-daily-objective"
              >
                <Zap className="w-3 h-3" style={{ color: "#38bdf8" }} />
                <span
                  className="font-mono text-xs font-bold"
                  style={{ color: "#38bdf8" }}
                >
                  {dailyCurrentValue}/{dailyTarget}
                </span>
                <span
                  className="font-mono text-xs"
                  style={{ color: "rgba(255,255,255,0.5)" }}
                >
                  {dailyPct}%
                </span>
              </div>
            </>
          )}
        </div>

        {/* Center: Timer */}
        <div className="flex items-center justify-center flex-shrink-0">
          {!isSurvival && (
            <motion.div
              animate={
                isLowTime
                  ? {
                      scale: [1, 1.06, 1],
                      transition: {
                        repeat: Number.POSITIVE_INFINITY,
                        duration: 0.6,
                      },
                    }
                  : { scale: 1 }
              }
              className="flex flex-col items-center leading-none"
              data-ocid="hud-timer"
            >
              <span
                className="font-mono text-[10px] font-bold tracking-widest"
                style={{ color: "rgba(255,255,255,0.45)" }}
              >
                TIME
              </span>
              <span
                className="font-mono text-xl font-black leading-tight"
                style={{ color: isLowTime ? "#ef4444" : "#fff" }}
              >
                {formatTime(timeLeft)}
              </span>
            </motion.div>
          )}
        </div>

        {/* Right section: action buttons */}
        <div className="flex items-center gap-2 justify-end">
          <button
            type="button"
            data-ocid="btn-mute-hud"
            onClick={onToggleMute}
            className={HUD_BTN}
            style={BTN_STYLE}
            aria-label={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </button>
          <button
            type="button"
            data-ocid="btn-fullscreen-hud"
            onClick={toggleFullscreen}
            className={HUD_BTN}
            style={BTN_STYLE}
            aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
          </button>
          <button
            type="button"
            data-ocid="btn-pause"
            onClick={onPause}
            className={HUD_BTN}
            style={{
              ...BTN_STYLE,
              background: "rgba(239,68,68,0.25)",
              border: "1px solid rgba(239,68,68,0.4)",
            }}
            aria-label="Pause game"
          >
            <Pause className="w-4 h-4" style={{ color: "#fca5a5" }} />
          </button>
        </div>
      </div>

      {/* ── Floating effects (non-blocking, above canvas, pointer-events-none) ── */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Hit streak badge (above bottom bar) */}
        <AnimatePresence>
          {hitStreak >= 3 && (
            <motion.div
              key={`streak-${Math.floor(hitStreak / 3)}`}
              initial={{ y: 24, opacity: 0, scale: 0.85 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: -12, opacity: 0, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 420, damping: 22 }}
              className="absolute bottom-16 left-1/2 -translate-x-1/2 rounded-2xl px-5 py-2"
              style={{
                background:
                  hitStreak >= 10
                    ? "linear-gradient(135deg, #f97316, #dc2626)"
                    : hitStreak >= 5
                      ? "rgba(234,179,8,0.92)"
                      : "rgba(250,204,21,0.88)",
                boxShadow:
                  hitStreak >= 10
                    ? "0 4px 24px rgba(249,115,22,0.55)"
                    : "0 4px 20px rgba(234,179,8,0.4)",
              }}
              data-ocid="hud-streak"
            >
              <span
                className="font-mono text-base font-black"
                style={{ color: "#000" }}
              >
                🔥 {hitStreak} HIT STREAK!
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Combo milestone flash */}
        <AnimatePresence>
          {currentCombo >= 5 && (
            <motion.div
              key={`pulse-${currentCombo}`}
              initial={{ opacity: 0.6, scale: 0.9 }}
              animate={{ opacity: 0, scale: 1.5 }}
              transition={{ duration: 0.5 }}
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(circle at 50% 50%, rgba(249,115,22,0.18) 0%, transparent 70%)",
              }}
            />
          )}
        </AnimatePresence>

        {/* Survival: low-life danger pulse */}
        <AnimatePresence>
          {isSurvival && lives <= 1 && lives > 0 && (
            <motion.div
              key="danger-pulse"
              initial={{ opacity: 0 }}
              animate={{
                opacity: [0, 0.22, 0],
                transition: { repeat: Number.POSITIVE_INFINITY, duration: 1.2 },
              }}
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(circle at 50% 50%, rgba(239,68,68,0.3) 0%, transparent 70%)",
              }}
            />
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
