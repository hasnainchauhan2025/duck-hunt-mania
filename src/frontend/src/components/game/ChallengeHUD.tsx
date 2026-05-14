import { Maximize2, Minimize2, Pause, Volume2, VolumeX } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { RefObject } from "react";
import { useFullscreen } from "../../hooks/useFullscreen";

export interface ChallengeHUDProps {
  score: number;
  timeLeft: number;
  totalTime: number;
  currentValue: number;
  target: number;
  objectiveText: string;
  currentCombo: number;
  hitStreak: number;
  isMuted: boolean;
  onPause: () => void;
  onToggleMute: () => void;
  /** Ref to the game container for fullscreen targeting */
  containerRef?: RefObject<HTMLElement | null>;
}

const HUD_BTN =
  "w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-150 hover:scale-110 active:scale-95 pointer-events-auto flex-shrink-0";
const BTN_STYLE = {
  background: "rgba(10,15,30,0.92)",
  backdropFilter: "blur(8px)",
  border: "1px solid rgba(255,255,255,0.14)",
  color: "rgba(255,255,255,0.9)",
};

export function formatTime(seconds: number): string {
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

export default function ChallengeHUD({
  score,
  timeLeft,
  totalTime,
  currentValue,
  target,
  objectiveText,
  currentCombo,
  hitStreak,
  isMuted,
  onPause,
  onToggleMute,
  containerRef,
}: ChallengeHUDProps) {
  const progressPct =
    target > 0 ? Math.min(100, (currentValue / target) * 100) : 0;
  const isLowTime = timeLeft <= 10 && totalTime > 0;
  const isComboActive = currentCombo >= 2;
  const comboLabel = getComboLabel(currentCombo);
  const comboColor = getComboColor(currentCombo);
  const isComplete = progressPct >= 100;
  const { isFullscreen, toggleFullscreen } = useFullscreen(containerRef);

  return (
    <>
      {/* ── Bottom Control Bar ─────────────────────────────────────────── */}
      <div
        className="game-bottom-bar"
        data-ocid="challenge-hud-bottom-bar"
        aria-live="polite"
      >
        {/* Left: Score + Combo + Progress */}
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
              data-ocid="challenge-hud-score"
            >
              {score.toLocaleString()}
            </motion.span>
          </div>

          <div
            className="h-8 w-px"
            style={{ background: "rgba(255,255,255,0.12)" }}
          />

          {/* Objective progress compact */}
          <div
            className="flex flex-col leading-none min-w-0 max-w-[140px]"
            data-ocid="challenge-hud-progress"
          >
            <span
              className="font-mono text-[10px] font-bold tracking-widest truncate"
              style={{ color: "rgba(255,255,255,0.45)" }}
            >
              {objectiveText}
            </span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <motion.span
                key={currentValue}
                initial={{ scale: 1.2 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 400, damping: 20 }}
                className="font-mono text-sm font-black"
                style={{ color: isComplete ? "#a78bfa" : "#fff" }}
              >
                {currentValue}/{target}
              </motion.span>
              {/* Mini progress bar */}
              <div
                className="flex-1 h-1.5 rounded-full overflow-hidden"
                style={{
                  background: "rgba(255,255,255,0.12)",
                  minWidth: "40px",
                }}
              >
                <motion.div
                  className="h-full rounded-full"
                  initial={{ width: "0%" }}
                  animate={{ width: `${progressPct}%` }}
                  transition={{ type: "spring", stiffness: 120, damping: 20 }}
                  style={{
                    background: isComplete
                      ? "linear-gradient(90deg, #a78bfa 0%, #7c3aed 100%)"
                      : progressPct >= 75
                        ? "linear-gradient(90deg, #ffd700 0%, #f97316 100%)"
                        : progressPct >= 50
                          ? "linear-gradient(90deg, #34d399 0%, #059669 100%)"
                          : "linear-gradient(90deg, #38bdf8 0%, #7c3aed 100%)",
                  }}
                />
              </div>
            </div>
          </div>

          {/* Combo badge */}
          <AnimatePresence>
            {isComboActive && (
              <motion.div
                key={comboLabel}
                initial={{ scale: 1.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ type: "spring", stiffness: 500, damping: 18 }}
                className="rounded-md px-2 py-0.5 flex items-center flex-shrink-0"
                style={{ background: comboColor }}
                data-ocid="challenge-hud-combo"
              >
                <span className="font-mono text-sm font-black text-white">
                  COMBO {comboLabel}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Center: Timer */}
        <div className="flex items-center justify-center flex-shrink-0">
          {totalTime > 0 && (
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
              data-ocid="challenge-hud-timer"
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

        {/* Right: Buttons */}
        <div className="flex items-center gap-2 justify-end">
          <button
            type="button"
            data-ocid="btn-challenge-mute"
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
            data-ocid="btn-challenge-fullscreen"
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
            data-ocid="btn-challenge-pause"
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

      {/* ── Floating effects (pointer-events-none) ── */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Complete banner */}
        <AnimatePresence>
          {isComplete && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="absolute top-4 left-1/2 -translate-x-1/2 px-5 py-2 rounded-xl font-mono text-sm font-black"
              style={{
                background: "rgba(124,58,237,0.9)",
                border: "1px solid rgba(167,139,250,0.5)",
                color: "#fff",
              }}
            >
              ✓ OBJECTIVE COMPLETE!
            </motion.div>
          )}
        </AnimatePresence>

        {/* Hit streak badge */}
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
              data-ocid="challenge-hud-streak"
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

        {/* Combo pulse */}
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
                  "radial-gradient(circle at 50% 50%, rgba(167,139,250,0.18) 0%, transparent 70%)",
              }}
            />
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
