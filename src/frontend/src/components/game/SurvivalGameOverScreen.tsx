import { Heart, Home, LogIn, RefreshCw, Trophy, Waves } from "lucide-react";
import { motion } from "motion/react";
import {
  useSubmitSurvivalScore,
  useSurvivalLeaderboard,
} from "../../hooks/useQueries";
import type { SurvivalLeaderboardEntry } from "../../types/extendedBackend";

interface SurvivalGameOverScreenProps {
  score: number;
  waveReached: number;
  duckHits: number;
  misses: number;
  peakCombo: number;
  isAuthenticated: boolean;
  onLogin: () => void;
  onRestart: () => void;
  onMainMenu: () => void;
}

const RANK_ICONS: Record<number, string> = { 1: "🥇", 2: "🥈", 3: "🥉" };

function StatRow({
  label,
  value,
  color,
  big,
}: {
  label: string;
  value: string;
  color?: string;
  big?: boolean;
}) {
  return (
    <div className="flex justify-between items-center">
      <span
        className="font-mono text-xs"
        style={{ color: "rgba(255,255,255,0.5)" }}
      >
        {label}:
      </span>
      <span
        className={`font-mono font-bold ${big ? "text-2xl" : "text-base"}`}
        style={{ color: color ?? "rgba(255,255,255,0.85)" }}
      >
        {value}
      </span>
    </div>
  );
}

export default function SurvivalGameOverScreen({
  score,
  waveReached,
  duckHits,
  misses,
  peakCombo,
  isAuthenticated,
  onLogin,
  onRestart,
  onMainMenu,
}: SurvivalGameOverScreenProps) {
  const submitSurvival = useSubmitSurvivalScore();
  const { data: survivalLB } = useSurvivalLeaderboard();

  const leaderboard: SurvivalLeaderboardEntry[] = survivalLB ?? [];
  const isSubmitted = submitSurvival.isSuccess;
  const isPersonalBest =
    submitSurvival.data?.__kind__ === "ok" &&
    submitSurvival.data.ok.isPersonalBest;

  const handleSubmit = () => {
    if (!isAuthenticated || isSubmitted) return;
    submitSurvival.mutate({
      waveNumber: waveReached,
      ducksHit: duckHits,
      score,
      misses,
      peakCombo,
    });
  };

  return (
    <div
      className="absolute inset-0 flex items-center justify-center gap-4 p-4"
      style={{ background: "rgba(0,0,0,0.65)", backdropFilter: "blur(8px)" }}
    >
      {/* ── Score Card ───────────────────────────────────────────────────── */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 22 }}
        className="rounded-2xl px-8 py-7 flex flex-col items-center gap-4 w-72 shrink-0"
        style={{
          background: "rgba(16,24,40,0.97)",
          border: "2px solid rgba(139,92,246,0.3)",
          boxShadow:
            "0 24px 60px rgba(0,0,0,0.7), 0 0 40px rgba(139,92,246,0.12)",
        }}
      >
        {/* Header */}
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-1">
            <Waves className="w-5 h-5" style={{ color: "#a78bfa" }} />
            <h2 className="font-display font-black text-3xl text-white">
              SURVIVED
            </h2>
          </div>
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
          {/* Lives lost indicator */}
          <div className="flex items-center justify-center gap-1 mt-1.5">
            {[0, 1, 2].map((i) => (
              <Heart
                key={`heart-${i}`}
                className="w-4 h-4"
                style={{ color: "rgba(239,68,68,0.3)", fill: "none" }}
              />
            ))}
          </div>
        </div>

        {/* Stats */}
        <div
          className="w-full rounded-xl p-4 space-y-2"
          style={{ background: "rgba(255,255,255,0.06)" }}
        >
          <StatRow
            label="SCORE"
            value={score.toLocaleString()}
            color="#fff"
            big
          />
          <StatRow
            label="WAVE REACHED"
            value={`${waveReached}`}
            color="#a78bfa"
          />
          <StatRow label="DUCKS HIT" value={`${duckHits}`} color="#86efac" />
          <StatRow
            label="MISSES"
            value={`${misses}`}
            color="rgba(255,255,255,0.7)"
          />
          {submitSurvival.data?.__kind__ === "ok" &&
            submitSurvival.data.ok.rank != null && (
              <StatRow
                label="RANK"
                value={`#${Number(submitSurvival.data.ok.rank)}`}
                color="#7ab4ff"
              />
            )}
        </div>

        {/* Submit / auth */}
        {!isSubmitted &&
          (isAuthenticated ? (
            <motion.button
              data-ocid="btn-submit-survival-score"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleSubmit}
              disabled={submitSurvival.isPending}
              className="w-full py-3 rounded-xl font-display font-bold text-base text-black"
              style={{
                background: submitSurvival.isPending
                  ? "rgba(167,139,250,0.5)"
                  : "linear-gradient(135deg, #a78bfa 0%, #7c3aed 100%)",
                boxShadow: "0 4px 16px rgba(139,92,246,0.35)",
              }}
            >
              {submitSurvival.isPending ? "SUBMITTING..." : "SUBMIT SCORE"}
            </motion.button>
          ) : (
            <motion.button
              data-ocid="btn-login-survival-gameover"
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

        {isSubmitted && (
          <div
            className="font-mono text-xs text-center"
            style={{ color: "#22c55e" }}
          >
            ✓ Score saved to survival leaderboard!
          </div>
        )}
        {submitSurvival.isError && (
          <div
            className="font-mono text-xs text-center"
            style={{ color: "#ef4444" }}
          >
            Failed to submit score. Try again.
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 w-full">
          <motion.button
            data-ocid="btn-survival-play-again"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            onClick={onRestart}
            className="flex-1 py-3.5 rounded-xl font-display font-bold text-base text-white flex items-center justify-center gap-1.5"
            style={{
              background: "linear-gradient(135deg, #a78bfa 0%, #7c3aed 100%)",
              boxShadow: "0 4px 16px rgba(139,92,246,0.4)",
            }}
          >
            <RefreshCw className="w-4 h-4" />
            TRY AGAIN
          </motion.button>
          <motion.button
            data-ocid="btn-survival-main-menu"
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
      </motion.div>

      {/* ── Survival Leaderboard Panel ─────────────────────────────────── */}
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
            border: "1px solid rgba(139,92,246,0.2)",
            boxShadow: "0 24px 60px rgba(0,0,0,0.6)",
          }}
        >
          <div className="flex items-center gap-2 mb-4">
            <Trophy className="w-5 h-5" style={{ color: "#a78bfa" }} />
            <span className="font-display font-black text-lg text-white">
              SURVIVAL TOP 5
            </span>
          </div>

          <div className="space-y-2">
            {leaderboard.slice(0, 5).map((entry) => {
              const rankNum = Number(entry.rank);
              const rankIcon = RANK_ICONS[rankNum] ?? `${rankNum}`;
              return (
                <div
                  key={`rank-${rankNum}`}
                  className="flex items-center gap-2 py-1.5 px-2 rounded-lg"
                  style={{
                    background:
                      rankNum <= 3 ? "rgba(139,92,246,0.1)" : "transparent",
                  }}
                  data-ocid={`survival-leaderboard-row-${rankNum}`}
                >
                  <span className="font-mono text-sm w-6 text-center">
                    {rankIcon}
                  </span>
                  <div className="flex-1 min-w-0">
                    <span
                      className="font-mono text-sm truncate block"
                      style={{
                        color:
                          rankNum <= 3 ? "#a78bfa" : "rgba(255,255,255,0.75)",
                      }}
                    >
                      {entry.displayName ?? "Anonymous"}
                    </span>
                  </div>
                  <div className="flex flex-col items-end shrink-0">
                    <span className="font-mono text-xs font-bold text-white">
                      {Number(entry.score).toLocaleString()}
                    </span>
                    <span
                      className="font-mono text-xs"
                      style={{ color: "#a78bfa" }}
                    >
                      W{Number(entry.waveNumber)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div
            className="mt-4 pt-3 border-t font-mono text-xs text-center"
            style={{
              borderColor: "rgba(139,92,246,0.2)",
              color: "rgba(255,255,255,0.35)",
            }}
          >
            Highest wave reached wins
          </div>
        </motion.div>
      )}
    </div>
  );
}
