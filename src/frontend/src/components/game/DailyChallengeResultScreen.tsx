import {
  CalendarCheck,
  CheckCircle2,
  ChevronRight,
  RefreshCw,
  Trophy,
  XCircle,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type {
  DailyChallengeResult,
  DailyChallengeStatusResult,
} from "../../types/extendedBackend";

interface DailyChallengeResultScreenProps {
  challenge: DailyChallengeResult;
  finalScore: number;
  finalDuckHits: number;
  completed: boolean;
  completionPct: number;
  bonusReward: string;
  history: DailyChallengeStatusResult[];
  isSubmitting: boolean;
  onRestart: () => void;
  onMainMenu: () => void;
}

const PANEL_BG = "rgba(10,15,30,0.97)";

function getMedalFromPct(pct: number): {
  emoji: string;
  label: string;
  color: string;
} {
  if (pct >= 100) return { emoji: "🥇", label: "COMPLETED!", color: "#ffd700" };
  if (pct >= 70)
    return { emoji: "🥈", label: "SILVER EFFORT", color: "#c0c0c0" };
  if (pct >= 40) return { emoji: "🥉", label: "BRONZE TRY", color: "#cd7f32" };
  return { emoji: "💪", label: "KEEP GOING", color: "#6b7280" };
}

function formatHistoryDate(challengeId: string): string {
  // challengeId is typically "YYYY-MM-DD"
  const parts = challengeId.split("-");
  if (parts.length === 3) {
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    const month = months[Number.parseInt(parts[1], 10) - 1] ?? "??";
    return `${month} ${Number.parseInt(parts[2], 10)}`;
  }
  return challengeId;
}

export default function DailyChallengeResultScreen({
  challenge,
  finalScore,
  finalDuckHits,
  completed,
  completionPct,
  bonusReward,
  history,
  isSubmitting,
  onRestart,
  onMainMenu,
}: DailyChallengeResultScreenProps) {
  const medal = getMedalFromPct(completionPct);
  const last3History = history.slice(0, 7);

  return (
    <div
      className="absolute inset-0 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.58)", backdropFilter: "blur(6px)" }}
    >
      <motion.div
        initial={{ scale: 0.88, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
        className="flex flex-col gap-3 max-w-sm w-full mx-4"
      >
        {/* Medal hero */}
        <motion.div
          initial={{ y: -14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.06 }}
          className="rounded-2xl px-5 pt-5 pb-4 text-center"
          style={{
            background: PANEL_BG,
            border: `2px solid ${medal.color}35`,
            boxShadow: `0 8px 40px rgba(0,0,0,0.6), 0 0 30px ${medal.color}18`,
          }}
        >
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{
              type: "spring",
              stiffness: 380,
              damping: 20,
              delay: 0.14,
            }}
            className="text-5xl mb-1"
          >
            {medal.emoji}
          </motion.div>

          <div
            className="font-display font-black text-xl leading-tight"
            style={{ color: medal.color }}
          >
            {medal.label}
          </div>

          <div
            className="font-mono text-xs mt-0.5"
            style={{ color: "rgba(255,255,255,0.45)" }}
          >
            {challenge.name}
          </div>

          {/* Completion ring */}
          <div className="mt-3 mb-1 relative flex items-center justify-center">
            <div
              className="absolute font-mono text-lg font-black"
              style={{ color: completed ? "#4ade80" : "#fff" }}
            >
              {completionPct}%
            </div>
            <svg width="80" height="80" viewBox="0 0 80 80" aria-hidden="true">
              <circle
                cx="40"
                cy="40"
                r="34"
                fill="none"
                stroke="rgba(255,255,255,0.07)"
                strokeWidth="7"
              />
              <motion.circle
                cx="40"
                cy="40"
                r="34"
                fill="none"
                stroke={completed ? "#4ade80" : medal.color}
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 34}`}
                initial={{ strokeDashoffset: 2 * Math.PI * 34 }}
                animate={{
                  strokeDashoffset:
                    2 * Math.PI * 34 * (1 - completionPct / 100),
                }}
                transition={{ duration: 0.9, delay: 0.25, ease: "easeOut" }}
                transform="rotate(-90 40 40)"
              />
            </svg>
          </div>

          {/* Bonus reward */}
          {completed && (
            <AnimatePresence>
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.55 }}
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-1 mt-1"
                style={{
                  background: "rgba(250,204,21,0.12)",
                  border: "1px solid rgba(250,204,21,0.35)",
                }}
              >
                <Trophy className="w-3.5 h-3.5" style={{ color: "#facc15" }} />
                <span
                  className="font-mono text-sm font-bold"
                  style={{ color: "#facc15" }}
                >
                  {bonusReward}
                </span>
              </motion.div>
            </AnimatePresence>
          )}
        </motion.div>

        {/* Stats row */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 }}
          className="grid grid-cols-2 gap-2.5"
        >
          {[
            {
              label: "SCORE",
              value: finalScore.toLocaleString(),
              color: "#ffd700",
            },
            {
              label: "DUCKS HIT",
              value: finalDuckHits.toString(),
              color: "#86efac",
            },
          ].map(({ label, value, color }) => (
            <div
              key={label}
              className="rounded-xl px-4 py-3 text-center"
              style={{
                background: PANEL_BG,
                border: "1px solid rgba(255,255,255,0.09)",
              }}
            >
              <div
                className="font-mono text-xs font-bold tracking-wider"
                style={{ color: "rgba(255,255,255,0.4)" }}
              >
                {label}
              </div>
              <div
                className="font-mono text-xl font-black mt-0.5"
                style={{ color }}
              >
                {value}
              </div>
            </div>
          ))}
        </motion.div>

        {/* Completion status line */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.17 }}
          className="rounded-xl px-4 py-2.5 flex items-center gap-3"
          style={{
            background: PANEL_BG,
            border: completed
              ? "1px solid rgba(74,222,128,0.28)"
              : "1px solid rgba(255,255,255,0.09)",
          }}
        >
          {completed ? (
            <CheckCircle2
              className="w-5 h-5 flex-shrink-0"
              style={{ color: "#4ade80" }}
            />
          ) : (
            <XCircle
              className="w-5 h-5 flex-shrink-0"
              style={{ color: "#f87171" }}
            />
          )}
          <div>
            <div
              className="font-mono text-xs font-bold"
              style={{ color: completed ? "#4ade80" : "#f87171" }}
            >
              {completed ? "Objective completed!" : "Objective not reached"}
            </div>
            <div
              className="font-mono text-xs"
              style={{ color: "rgba(255,255,255,0.38)" }}
            >
              Target: {Number(challenge.target).toLocaleString()} — you reached{" "}
              {completionPct}%
            </div>
          </div>
          {isSubmitting && (
            <div
              className="ml-auto w-4 h-4 rounded-full border-2 border-t-transparent animate-spin"
              style={{ borderColor: "#38bdf8", borderTopColor: "transparent" }}
              aria-label="Saving result..."
            />
          )}
        </motion.div>

        {/* Daily history preview */}
        {last3History.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.22 }}
            className="rounded-xl px-4 pt-3 pb-2.5"
            style={{
              background: PANEL_BG,
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            <div className="flex items-center gap-1.5 mb-2">
              <CalendarCheck
                className="w-3.5 h-3.5"
                style={{ color: "#38bdf8" }}
              />
              <span
                className="font-mono text-xs font-bold tracking-wider"
                style={{ color: "rgba(255,255,255,0.45)" }}
              >
                RECENT HISTORY
              </span>
            </div>
            <div className="flex flex-col gap-1">
              {last3History.map((h) => (
                <div
                  key={h.challengeId}
                  className="flex items-center justify-between"
                >
                  <span
                    className="font-mono text-xs"
                    style={{ color: "rgba(255,255,255,0.5)" }}
                  >
                    {formatHistoryDate(h.challengeId)}
                  </span>
                  <span
                    className="font-mono text-xs font-bold"
                    style={{ color: h.completed ? "#4ade80" : "#f87171" }}
                  >
                    {h.completed ? "✓ Done" : `${Number(h.currentValue)} hit`}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.28 }}
          className="flex gap-2.5"
        >
          <motion.button
            data-ocid="btn-daily-result-menu"
            whileTap={{ scale: 0.96 }}
            onClick={onMainMenu}
            className="flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl font-display font-bold text-sm"
            style={{
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.12)",
              color: "rgba(255,255,255,0.65)",
            }}
          >
            Menu
          </motion.button>

          <motion.button
            data-ocid="btn-daily-result-retry"
            whileTap={{ scale: 0.97 }}
            whileHover={{ scale: 1.02 }}
            onClick={onRestart}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-display font-black text-sm"
            style={{
              background: "linear-gradient(135deg, #06b6d4 0%, #0284c7 100%)",
              color: "#000",
              boxShadow: "0 4px 16px rgba(6,182,212,0.38)",
            }}
          >
            <RefreshCw className="w-4 h-4" />
            Try Again
          </motion.button>

          <motion.button
            data-ocid="btn-daily-result-next"
            whileTap={{ scale: 0.96 }}
            onClick={onMainMenu}
            className="flex items-center justify-center p-3 rounded-xl"
            style={{
              background: "rgba(6,182,212,0.1)",
              border: "1px solid rgba(6,182,212,0.25)",
              color: "#38bdf8",
            }}
            aria-label="Back to menu"
          >
            <ChevronRight className="w-5 h-5" />
          </motion.button>
        </motion.div>
      </motion.div>
    </div>
  );
}
