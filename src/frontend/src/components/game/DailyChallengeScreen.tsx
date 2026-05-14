import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  Star,
  Trophy,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type {
  DailyChallengeResult,
  DailyChallengeStatusResult,
} from "../../types/extendedBackend";

interface DailyChallengeScreenProps {
  challenge: DailyChallengeResult | null;
  status: DailyChallengeStatusResult | null;
  isLoading: boolean;
  onPlay: () => void;
  onBack: () => void;
}

const PANEL_BG = "rgba(10,15,30,0.97)";
const PANEL_BORDER = "rgba(255,255,255,0.10)";

function formatCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

function getMidnightUTCMs(): number {
  const now = new Date();
  const midnight = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1),
  );
  return midnight.getTime() - Date.now();
}

function getObjectiveLabel(type: string): string {
  switch (type) {
    case "shootCount":
      return "Ducks to hit";
    case "scoreTarget":
      return "Score to reach";
    case "comboReach":
      return "Max combo";
    case "noDuckEscape":
      return "Zero escapes";
    case "goldenStreak":
      return "Golden ducks in a row";
    default:
      return "Objective";
  }
}

export default function DailyChallengeScreen({
  challenge,
  status,
  isLoading,
  onPlay,
  onBack,
}: DailyChallengeScreenProps) {
  const [countdown, setCountdown] = useState<number>(getMidnightUTCMs());

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown(getMidnightUTCMs());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const isCompleted = status?.completed ?? false;
  const currentValue = status ? Number(status.currentValue) : 0;
  const target = challenge ? Number(challenge.target) : 0;
  const progressPct =
    target > 0 ? Math.min(100, Math.round((currentValue / target) * 100)) : 0;

  return (
    <div
      className="absolute inset-0 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.52)", backdropFilter: "blur(5px)" }}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 280, damping: 26 }}
        className="flex flex-col gap-3.5 max-w-sm w-full mx-4"
      >
        {/* Header */}
        <motion.div
          initial={{ y: -10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.05 }}
          className="rounded-2xl px-5 pt-5 pb-4"
          style={{
            background: PANEL_BG,
            border: "2px solid #06b6d440",
            boxShadow:
              "0 8px 40px rgba(0,0,0,0.6), 0 0 30px rgba(6,182,212,0.12)",
          }}
        >
          {/* Title row */}
          <div className="flex items-center gap-2 mb-1">
            <div
              className="flex items-center justify-center w-9 h-9 rounded-xl"
              style={{
                background: "rgba(6,182,212,0.15)",
                border: "1px solid rgba(6,182,212,0.3)",
              }}
            >
              <Zap className="w-5 h-5" style={{ color: "#38bdf8" }} />
            </div>
            <div>
              <div
                className="font-mono text-xs font-bold tracking-widest"
                style={{ color: "#38bdf8" }}
              >
                DAILY CHALLENGE
              </div>
              <div
                className="font-mono text-xs"
                style={{ color: "rgba(255,255,255,0.4)" }}
              >
                Resets in{" "}
                <span style={{ color: "#38bdf8" }}>
                  {formatCountdown(countdown)}
                </span>
              </div>
            </div>
            {isCompleted && (
              <div
                className="ml-auto flex items-center gap-1 rounded-full px-2 py-0.5"
                style={{
                  background: "rgba(34,197,94,0.18)",
                  border: "1px solid rgba(34,197,94,0.4)",
                }}
              >
                <CheckCircle2
                  className="w-3.5 h-3.5"
                  style={{ color: "#4ade80" }}
                />
                <span
                  className="font-mono text-xs font-bold"
                  style={{ color: "#4ade80" }}
                >
                  DONE
                </span>
              </div>
            )}
          </div>

          {/* Countdown clock */}
          <div
            className="mt-3 flex items-center justify-center gap-2 rounded-xl py-2.5 px-4"
            style={{
              background: "rgba(6,182,212,0.08)",
              border: "1px solid rgba(6,182,212,0.18)",
            }}
          >
            <Clock className="w-4 h-4" style={{ color: "#38bdf8" }} />
            <span
              className="font-mono text-base font-black tracking-widest"
              style={{ color: "#38bdf8" }}
            >
              {formatCountdown(countdown)}
            </span>
            <span
              className="font-mono text-xs"
              style={{ color: "rgba(255,255,255,0.4)" }}
            >
              until reset
            </span>
          </div>
        </motion.div>

        {/* Challenge card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-2xl px-5 py-4"
          style={{
            background: PANEL_BG,
            border: `1.5px solid ${PANEL_BORDER}`,
            boxShadow: "0 4px 20px rgba(0,0,0,0.4)",
          }}
        >
          {isLoading && (
            <div className="flex flex-col gap-2">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-4 rounded-lg animate-pulse"
                  style={{
                    background: "rgba(255,255,255,0.08)",
                    width: `${60 + i * 12}%`,
                  }}
                />
              ))}
            </div>
          )}

          {!isLoading && !challenge && (
            <div className="text-center py-4">
              <CalendarCheck
                className="w-10 h-10 mx-auto mb-2"
                style={{ color: "rgba(255,255,255,0.25)" }}
              />
              <p
                className="font-mono text-sm"
                style={{ color: "rgba(255,255,255,0.4)" }}
              >
                No challenge available today.
              </p>
            </div>
          )}

          {!isLoading && challenge && (
            <>
              <div
                className="font-display font-black text-lg leading-tight"
                style={{ color: "#fff" }}
              >
                {challenge.name}
              </div>
              <p
                className="font-mono text-xs mt-1 leading-relaxed"
                style={{ color: "rgba(255,255,255,0.55)" }}
              >
                {challenge.description}
              </p>

              {/* Objective detail */}
              <div
                className="mt-3 rounded-xl px-3 py-2.5 flex items-center justify-between"
                style={{
                  background: "rgba(6,182,212,0.09)",
                  border: "1px solid rgba(6,182,212,0.2)",
                }}
              >
                <span
                  className="font-mono text-xs"
                  style={{ color: "rgba(255,255,255,0.5)" }}
                >
                  {getObjectiveLabel(challenge.objectiveType)}
                </span>
                <span
                  className="font-mono text-base font-black"
                  style={{ color: "#38bdf8" }}
                >
                  {target.toLocaleString()}
                </span>
              </div>

              {/* Reward */}
              <div
                className="mt-2 rounded-xl px-3 py-2 flex items-center gap-2"
                style={{
                  background: "rgba(250,204,21,0.07)",
                  border: "1px solid rgba(250,204,21,0.18)",
                }}
              >
                <Trophy
                  className="w-4 h-4 flex-shrink-0"
                  style={{ color: "#facc15" }}
                />
                <span
                  className="font-mono text-xs"
                  style={{ color: "#facc15" }}
                >
                  {challenge.reward}
                </span>
              </div>

              {/* Progress bar (if previously attempted) */}
              {status && (
                <div className="mt-3">
                  <div className="flex items-center justify-between mb-1.5">
                    <span
                      className="font-mono text-xs"
                      style={{ color: "rgba(255,255,255,0.45)" }}
                    >
                      Your progress
                    </span>
                    <span
                      className="font-mono text-xs font-bold"
                      style={{ color: "#fff" }}
                    >
                      {currentValue}/{target}
                      <span
                        className="ml-1"
                        style={{ color: "rgba(255,255,255,0.4)" }}
                      >
                        ({progressPct}%)
                      </span>
                    </span>
                  </div>
                  <div
                    className="relative h-2 rounded-full overflow-hidden"
                    style={{ background: "rgba(255,255,255,0.1)" }}
                  >
                    <motion.div
                      className="absolute inset-y-0 left-0 rounded-full"
                      style={{
                        background: isCompleted
                          ? "#4ade80"
                          : "linear-gradient(90deg, #06b6d4, #38bdf8)",
                      }}
                      initial={{ width: 0 }}
                      animate={{ width: `${progressPct}%` }}
                      transition={{ duration: 0.6, delay: 0.2 }}
                    />
                  </div>
                </div>
              )}
            </>
          )}
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18 }}
          className="flex gap-2.5"
        >
          <motion.button
            data-ocid="btn-daily-back"
            whileTap={{ scale: 0.96 }}
            onClick={onBack}
            className="flex items-center justify-center px-5 py-3 rounded-xl font-display font-bold text-sm"
            style={{
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.12)",
              color: "rgba(255,255,255,0.65)",
            }}
          >
            ← Back
          </motion.button>

          <motion.button
            data-ocid="btn-daily-play"
            whileTap={{ scale: 0.97 }}
            whileHover={{ scale: 1.02 }}
            onClick={onPlay}
            disabled={isLoading || !challenge}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-display font-black text-base"
            style={{
              background: isCompleted
                ? "rgba(6,182,212,0.18)"
                : "linear-gradient(135deg, #06b6d4 0%, #0284c7 100%)",
              border: isCompleted ? "1.5px solid rgba(6,182,212,0.4)" : "none",
              color: isCompleted ? "#38bdf8" : "#000",
              opacity: isLoading || !challenge ? 0.45 : 1,
              cursor: isLoading || !challenge ? "not-allowed" : "pointer",
              boxShadow: isCompleted
                ? "none"
                : "0 4px 18px rgba(6,182,212,0.4)",
            }}
          >
            <Star className="w-4 h-4" />
            {isCompleted ? "Play Again" : "Start Challenge"}
          </motion.button>
        </motion.div>
      </motion.div>
    </div>
  );
}
