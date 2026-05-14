import { Crown, Home, LogIn, RefreshCw, Trophy } from "lucide-react";
import { motion } from "motion/react";
import type { LeaderboardEntry, SubmitScoreResult } from "../../backend.d.ts";

interface GameOverScreenProps {
  score: number;
  duckHits: number;
  misses: number;
  peakCombo: number;
  leaderboard: LeaderboardEntry[];
  isAuthenticated: boolean;
  isSubmitting: boolean;
  submitResult: SubmitScoreResult | null;
  onSubmitScore: () => void;
  onLogin: () => void;
  onRestart: () => void;
  onMainMenu: () => void;
  onShowLeaderboard?: () => void;
}

const RANK_ICONS: Record<number, string> = { 1: "🥇", 2: "🥈", 3: "🥉" };

export default function GameOverScreen({
  score,
  duckHits,
  misses,
  peakCombo,
  leaderboard,
  isAuthenticated,
  isSubmitting,
  submitResult,
  onSubmitScore,
  onLogin,
  onRestart,
  onMainMenu,
  onShowLeaderboard,
}: GameOverScreenProps) {
  const isPersonalBest =
    submitResult?.__kind__ === "ok" && submitResult.ok.isPersonalBest;
  const rank = submitResult?.__kind__ === "ok" ? submitResult.ok.rank : null;
  const submitError =
    submitResult?.__kind__ === "err" ? submitResult.err : null;

  return (
    <div
      className="absolute inset-0 flex items-center justify-center gap-4 p-4"
      style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(6px)" }}
    >
      {/* Score Card */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 22 }}
        className="rounded-2xl px-8 py-7 flex flex-col items-center gap-4 w-72 shrink-0"
        style={{
          background: "rgba(16,24,40,0.97)",
          border: "2px solid rgba(255,255,255,0.15)",
          boxShadow: "0 24px 60px rgba(0,0,0,0.7)",
        }}
      >
        <div className="text-center">
          <h2 className="font-display font-black text-3xl text-white">
            GAME OVER
          </h2>
          {isPersonalBest && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="mt-1 font-mono text-sm font-bold"
              style={{ color: "#ffd700" }}
            >
              ⭐ NEW PERSONAL BEST!
            </motion.div>
          )}
        </div>

        {/* Stats */}
        <div
          className="w-full rounded-xl p-4 space-y-2"
          style={{ background: "rgba(255,255,255,0.06)" }}
        >
          {[
            {
              label: "SCORE",
              value: score.toLocaleString(),
              color: "#fff",
              big: true,
            },
            {
              label: "DUCKS HIT",
              value: `${duckHits}`,
              color: "rgba(255,255,255,0.8)",
            },
            {
              label: "MISSES",
              value: `${misses}`,
              color: "rgba(255,255,255,0.8)",
            },
            { label: "PEAK COMBO", value: `x${peakCombo}`, color: "#ffd700" },
            ...(rank != null
              ? [{ label: "RANK", value: `#${Number(rank)}`, color: "#7ab4ff" }]
              : []),
          ].map((item) => (
            <div key={item.label} className="flex justify-between items-center">
              <span
                className="font-mono text-xs"
                style={{ color: "rgba(255,255,255,0.5)" }}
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

        {/* Submit / auth */}
        {!submitResult &&
          (isAuthenticated ? (
            <motion.button
              data-ocid="btn-submit-score"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={onSubmitScore}
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl font-display font-bold text-base text-black"
              style={{
                background: isSubmitting
                  ? "rgba(255,215,0,0.5)"
                  : "linear-gradient(135deg, #ffd700 0%, #ff8c00 100%)",
                boxShadow: "0 4px 16px rgba(255,180,0,0.35)",
              }}
            >
              {isSubmitting ? "SUBMITTING..." : "SUBMIT SCORE"}
            </motion.button>
          ) : (
            <motion.button
              data-ocid="btn-login-gameover"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={onLogin}
              className="w-full py-3 rounded-xl font-display font-bold text-base flex items-center justify-center gap-2"
              style={{
                background: "rgba(79,131,255,0.25)",
                border: "1px solid rgba(79,131,255,0.4)",
                color: "#7ab4ff",
              }}
            >
              <LogIn className="w-4 h-4" />
              LOGIN TO SAVE
            </motion.button>
          ))}

        {submitResult?.__kind__ === "ok" && (
          <div
            className="font-mono text-xs text-center"
            style={{ color: "#22c55e" }}
          >
            ✓ Score saved to leaderboard!
          </div>
        )}
        {submitError && (
          <div
            className="font-mono text-xs text-center"
            style={{ color: "#ef4444" }}
          >
            Failed: {submitError}
          </div>
        )}

        {/* Action buttons */}
        <div className="flex gap-3 w-full">
          <motion.button
            data-ocid="btn-play-again"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            onClick={onRestart}
            className="flex-1 py-3.5 rounded-xl font-display font-bold text-base text-black flex items-center justify-center gap-1.5"
            style={{
              background: "linear-gradient(135deg, #ffd700 0%, #ff8c00 100%)",
              boxShadow: "0 4px 16px rgba(255,180,0,0.35)",
            }}
          >
            <RefreshCw className="w-4 h-4" />
            PLAY AGAIN
          </motion.button>
          <motion.button
            data-ocid="btn-main-menu-gameover"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            onClick={onMainMenu}
            className="flex-1 py-3.5 rounded-xl font-display font-bold text-base text-white flex items-center justify-center gap-1.5"
            style={{
              background: "rgba(79,131,255,0.2)",
              border: "1px solid rgba(79,131,255,0.3)",
            }}
          >
            <Home className="w-4 h-4" />
            MENU
          </motion.button>
        </div>

        {/* Full leaderboard link */}
        {onShowLeaderboard && (
          <motion.button
            data-ocid="btn-show-leaderboard-gameover"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={onShowLeaderboard}
            className="w-full py-2.5 rounded-xl font-display font-bold text-sm flex items-center justify-center gap-2"
            style={{
              background: "rgba(255,215,0,0.08)",
              border: "1px solid rgba(255,215,0,0.2)",
              color: "#ffd700",
            }}
          >
            <Trophy className="w-4 h-4" />
            VIEW FULL LEADERBOARD
          </motion.button>
        )}
      </motion.div>

      {/* Leaderboard Panel */}
      {leaderboard.length > 0 && (
        <motion.div
          initial={{ x: 40, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{
            delay: 0.15,
            type: "spring",
            stiffness: 220,
            damping: 22,
          }}
          className="rounded-2xl px-5 py-6 w-64 shrink-0 hidden sm:block"
          style={{
            background: "rgba(16,24,40,0.95)",
            border: "1px solid rgba(255,255,255,0.1)",
            boxShadow: "0 24px 60px rgba(0,0,0,0.6)",
          }}
        >
          <div className="flex items-center gap-2 mb-4">
            <Trophy className="w-5 h-5" style={{ color: "#ffd700" }} />
            <span className="font-display font-black text-lg text-white">
              LEADERBOARD
            </span>
          </div>

          <div className="space-y-2">
            {leaderboard.slice(0, 10).map((entry) => {
              const rankNum = Number(entry.rank);
              const rankIcon = RANK_ICONS[rankNum] ?? `${rankNum}`;
              return (
                <div
                  key={`rank-${Number(entry.rank)}`}
                  className="flex items-center gap-2 py-1.5 px-2 rounded-lg"
                  style={{
                    background:
                      rankNum <= 3 ? "rgba(255,215,0,0.08)" : "transparent",
                  }}
                  data-ocid={`leaderboard-row-${rankNum}`}
                >
                  <span className="font-mono text-sm w-6 text-center">
                    {rankIcon}
                  </span>
                  <div className="flex-1 min-w-0">
                    <span
                      className="font-mono text-sm truncate block"
                      style={{
                        color:
                          rankNum <= 3 ? "#ffd700" : "rgba(255,255,255,0.75)",
                      }}
                    >
                      {entry.displayName ?? "Anonymous"}
                    </span>
                  </div>
                  <span className="font-mono text-sm font-bold text-white shrink-0">
                    {Number(entry.score).toLocaleString()}
                  </span>
                  {Number(entry.peakCombo) >= 5 && (
                    <Crown
                      className="w-3 h-3 shrink-0"
                      style={{ color: "#ffd700" }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </motion.div>
      )}
    </div>
  );
}
