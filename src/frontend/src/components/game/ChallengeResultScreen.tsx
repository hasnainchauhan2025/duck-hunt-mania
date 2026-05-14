import { Home, RefreshCw, Trophy } from "lucide-react";
import { motion } from "motion/react";
import type { MedalType } from "../../game/types";

interface ChallengeResultScreenProps {
  challengeName: string;
  objectiveText: string;
  completionPct: number;
  medal: MedalType;
  timeUsed: number; // seconds used (totalTime - timeLeft), 0 if no time limit
  score: number;
  isSubmitting: boolean;
  onRetry: () => void;
  onBackToChallenges: () => void;
  onMainMenu: () => void;
}

const MEDAL_CONFIG: Record<
  MedalType,
  {
    label: string;
    emoji: string;
    color: string;
    bg: string;
    glow: string;
    shadow: string;
  }
> = {
  gold: {
    label: "GOLD MEDAL",
    emoji: "🥇",
    color: "#ffd700",
    bg: "rgba(255,215,0,0.14)",
    glow: "0 0 32px rgba(255,215,0,0.45)",
    shadow: "rgba(255,215,0,0.35)",
  },
  silver: {
    label: "SILVER MEDAL",
    emoji: "🥈",
    color: "#c0c0c0",
    bg: "rgba(192,192,192,0.14)",
    glow: "0 0 28px rgba(192,192,192,0.3)",
    shadow: "rgba(192,192,192,0.25)",
  },
  bronze: {
    label: "BRONZE MEDAL",
    emoji: "🥉",
    color: "#cd7f32",
    bg: "rgba(205,127,50,0.14)",
    glow: "0 0 24px rgba(205,127,50,0.35)",
    shadow: "rgba(205,127,50,0.3)",
  },
  none: {
    label: "NOT COMPLETED",
    emoji: "💨",
    color: "rgba(255,255,255,0.4)",
    bg: "rgba(255,255,255,0.05)",
    glow: "none",
    shadow: "rgba(0,0,0,0.2)",
  },
};

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

function ProgressArc({ pct, color }: { pct: number; color: string }) {
  const r = 44;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - Math.min(pct, 100) / 100);
  return (
    <svg
      width={112}
      height={112}
      className="rotate-[-90deg]"
      aria-label="Challenge progress arc"
    >
      <title>Challenge completion progress</title>
      <circle
        cx={56}
        cy={56}
        r={r}
        fill="none"
        stroke="rgba(255,255,255,0.08)"
        strokeWidth={8}
      />
      <motion.circle
        cx={56}
        cy={56}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={8}
        strokeLinecap="round"
        strokeDasharray={circ}
        initial={{ strokeDashoffset: circ }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
        style={{ filter: `drop-shadow(0 0 6px ${color}80)` }}
      />
    </svg>
  );
}

export default function ChallengeResultScreen({
  challengeName,
  objectiveText,
  completionPct,
  medal,
  timeUsed,
  score,
  isSubmitting,
  onRetry,
  onBackToChallenges,
  onMainMenu,
}: ChallengeResultScreenProps) {
  const cfg = MEDAL_CONFIG[medal];
  const clampedPct = Math.min(100, Math.max(0, completionPct));

  return (
    <div
      className="absolute inset-0 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }}
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 22 }}
        className="rounded-2xl px-8 py-7 flex flex-col items-center gap-5 w-80"
        style={{
          background: "rgba(12,18,36,0.98)",
          border: `2px solid ${cfg.color}40`,
          boxShadow: `0 24px 60px rgba(0,0,0,0.75), ${cfg.glow}`,
        }}
        data-ocid="challenge-result-screen"
      >
        {/* Challenge name */}
        <div className="text-center">
          <p
            className="font-mono text-xs font-bold tracking-widest mb-1"
            style={{ color: "rgba(255,255,255,0.4)" }}
          >
            CHALLENGE COMPLETE
          </p>
          <h2 className="font-display font-black text-xl text-white leading-tight">
            {challengeName}
          </h2>
          <p
            className="font-mono text-xs mt-1"
            style={{ color: "rgba(255,255,255,0.5)" }}
          >
            {objectiveText}
          </p>
        </div>

        {/* Medal + progress arc */}
        <div className="relative flex items-center justify-center">
          <ProgressArc pct={clampedPct} color={cfg.color} />
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{
                type: "spring",
                stiffness: 320,
                damping: 18,
                delay: 0.5,
              }}
              className="text-4xl leading-none"
            >
              {cfg.emoji}
            </motion.span>
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="font-mono text-lg font-black mt-1"
              style={{ color: cfg.color }}
            >
              {Math.round(clampedPct)}%
            </motion.span>
          </div>
        </div>

        {/* Medal label */}
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{
            delay: 0.55,
            type: "spring",
            stiffness: 300,
            damping: 20,
          }}
          className="px-5 py-2 rounded-xl font-display font-black text-sm tracking-wider"
          style={{
            background: cfg.bg,
            color: cfg.color,
            boxShadow: `0 4px 16px ${cfg.shadow}`,
            border: `1px solid ${cfg.color}35`,
          }}
        >
          {cfg.label}
        </motion.div>

        {/* Stats */}
        <div
          className="w-full rounded-xl p-4 space-y-2.5"
          style={{ background: "rgba(255,255,255,0.05)" }}
        >
          {[
            {
              label: "SCORE",
              value: score.toLocaleString(),
              color: "#fff",
              big: true,
            },
            {
              label: "OBJECTIVE",
              value: `${Math.round(clampedPct)}%`,
              color: cfg.color,
            },
            ...(timeUsed > 0
              ? [
                  {
                    label: "TIME USED",
                    value: formatTime(timeUsed),
                    color: "rgba(255,255,255,0.75)",
                  },
                ]
              : []),
          ].map((item) => (
            <div key={item.label} className="flex justify-between items-center">
              <span
                className="font-mono text-xs"
                style={{ color: "rgba(255,255,255,0.45)" }}
              >
                {item.label}:
              </span>
              <span
                className={`font-mono font-bold ${item.big ? "text-2xl" : "text-base"}`}
                style={{ color: item.color }}
              >
                {item.value}
              </span>
            </div>
          ))}
        </div>

        {/* Submitting indicator */}
        {isSubmitting && (
          <div
            className="font-mono text-xs"
            style={{ color: "rgba(255,255,255,0.4)" }}
          >
            Saving result...
          </div>
        )}

        {/* Action buttons */}
        <div className="flex gap-3 w-full">
          <motion.button
            data-ocid="btn-challenge-retry"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            onClick={onRetry}
            className="flex-1 py-3 rounded-xl font-display font-bold text-sm text-black flex items-center justify-center gap-1.5"
            style={{
              background: `linear-gradient(135deg, ${cfg.color} 0%, ${cfg.color}aa 100%)`,
              boxShadow: `0 4px 16px ${cfg.shadow}`,
            }}
          >
            <RefreshCw className="w-4 h-4" />
            RETRY
          </motion.button>
          <motion.button
            data-ocid="btn-challenge-back-from-result"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            onClick={onBackToChallenges}
            className="flex-1 py-3 rounded-xl font-display font-bold text-sm flex items-center justify-center gap-1.5"
            style={{
              background: "rgba(167,139,250,0.18)",
              border: "1px solid rgba(167,139,250,0.35)",
              color: "#a78bfa",
            }}
          >
            <Trophy className="w-4 h-4" />
            CHALLENGES
          </motion.button>
        </div>

        <motion.button
          data-ocid="btn-challenge-main-menu"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={onMainMenu}
          className="w-full py-2.5 rounded-xl font-display font-bold text-sm flex items-center justify-center gap-2"
          style={{
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.1)",
            color: "rgba(255,255,255,0.55)",
          }}
        >
          <Home className="w-4 h-4" />
          MAIN MENU
        </motion.button>
      </motion.div>
    </div>
  );
}
