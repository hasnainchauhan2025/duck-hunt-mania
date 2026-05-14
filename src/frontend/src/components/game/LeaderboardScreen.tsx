import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { ArrowLeft, Crown, LogIn, RotateCcw, Trophy } from "lucide-react";
import { motion } from "motion/react";
import { useMemo } from "react";
import type { LeaderboardEntry } from "../../backend.d.ts";
import { useLeaderboard } from "../../hooks/useQueries";

interface LeaderboardScreenProps {
  onBack: () => void;
}

const RANK_MEDAL: Record<number, string> = { 1: "🥇", 2: "🥈", 3: "🥉" };

function LeaderboardRow({
  entry,
  isCurrentPlayer,
  index,
}: {
  entry: LeaderboardEntry;
  isCurrentPlayer: boolean;
  index: number;
}) {
  const rankNum = Number(entry.rank);
  const medal = RANK_MEDAL[rankNum];
  const isTop3 = rankNum <= 3;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.04, duration: 0.3 }}
      data-ocid={`leaderboard-row-${rankNum}`}
      className="flex items-center gap-3 py-2.5 px-3 rounded-xl"
      style={{
        background: isCurrentPlayer
          ? "rgba(122,180,255,0.18)"
          : isTop3
            ? "rgba(255,215,0,0.07)"
            : "rgba(255,255,255,0.04)",
        border: isCurrentPlayer
          ? "1px solid rgba(122,180,255,0.4)"
          : isTop3
            ? "1px solid rgba(255,215,0,0.15)"
            : "1px solid transparent",
      }}
    >
      {/* Rank */}
      <span
        className="font-mono text-sm font-bold w-8 text-center shrink-0"
        style={{ color: isTop3 ? "#ffd700" : "rgba(255,255,255,0.4)" }}
      >
        {medal ?? `#${rankNum}`}
      </span>

      {/* Name */}
      <span
        className="font-mono text-sm flex-1 min-w-0 truncate"
        style={{
          color: isCurrentPlayer
            ? "#7ab4ff"
            : isTop3
              ? "#ffd700"
              : "rgba(255,255,255,0.8)",
          fontWeight: isCurrentPlayer || isTop3 ? 700 : 400,
        }}
      >
        {entry.displayName ?? "Anonymous"}
        {isCurrentPlayer && (
          <span
            className="ml-1 text-xs"
            style={{ color: "rgba(122,180,255,0.7)" }}
          >
            (you)
          </span>
        )}
      </span>

      {/* Peak combo badge */}
      {Number(entry.peakCombo) >= 5 && (
        <Crown className="w-3.5 h-3.5 shrink-0" style={{ color: "#ffd700" }} />
      )}

      {/* Score */}
      <span
        className="font-mono text-sm font-bold shrink-0"
        style={{ color: isCurrentPlayer ? "#7ab4ff" : "#fff" }}
      >
        {Number(entry.score).toLocaleString()}
      </span>
    </motion.div>
  );
}

export default function LeaderboardScreen({ onBack }: LeaderboardScreenProps) {
  const { data: leaderboard, isLoading, refetch } = useLeaderboard();
  const { loginStatus, login, identity } = useInternetIdentity();
  const isAuthenticated = loginStatus === "success";

  const currentPlayerPrincipal = identity?.getPrincipal().toText();

  const entries = useMemo(() => leaderboard ?? [], [leaderboard]);

  return (
    <div
      className="absolute inset-0 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.72)", backdropFilter: "blur(8px)" }}
    >
      <motion.div
        initial={{ scale: 0.88, opacity: 0, y: 24 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 280, damping: 24 }}
        className="w-full max-w-md rounded-2xl flex flex-col overflow-hidden"
        style={{
          background: "rgba(14,22,36,0.98)",
          border: "2px solid rgba(255,255,255,0.12)",
          boxShadow: "0 32px 80px rgba(0,0,0,0.7)",
          maxHeight: "90vh",
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-4 shrink-0"
          style={{
            background: "rgba(255,215,0,0.08)",
            borderBottom: "1px solid rgba(255,215,0,0.15)",
          }}
        >
          <button
            type="button"
            data-ocid="btn-leaderboard-back"
            onClick={onBack}
            className="flex items-center gap-2 py-2 px-3 rounded-xl font-display font-bold text-sm transition-smooth"
            style={{
              background: "rgba(255,255,255,0.08)",
              color: "rgba(255,255,255,0.7)",
              border: "1px solid rgba(255,255,255,0.12)",
            }}
            aria-label="Back"
          >
            <ArrowLeft className="w-4 h-4" />
            BACK
          </button>

          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5" style={{ color: "#ffd700" }} />
            <span className="font-display font-black text-xl text-white tracking-wide">
              LEADERBOARD
            </span>
          </div>

          <button
            type="button"
            data-ocid="btn-leaderboard-refresh"
            onClick={() => refetch()}
            className="p-2 rounded-xl transition-smooth"
            style={{
              background: "rgba(255,255,255,0.08)",
              color: "rgba(255,255,255,0.6)",
              border: "1px solid rgba(255,255,255,0.1)",
            }}
            aria-label="Refresh leaderboard"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Subtitle */}
        <div
          className="px-5 py-2 shrink-0"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
        >
          <p
            className="font-mono text-xs text-center"
            style={{ color: "rgba(255,255,255,0.35)" }}
          >
            Top 100 Global Scores • Auto-refreshes every 30s
          </p>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-1.5">
          {isLoading ? (
            <div className="flex flex-col gap-2 py-4">
              {["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"].map((id) => (
                <div
                  key={id}
                  className="h-10 rounded-xl animate-pulse"
                  style={{ background: "rgba(255,255,255,0.06)" }}
                />
              ))}
            </div>
          ) : entries.length === 0 ? (
            <div
              className="flex flex-col items-center gap-3 py-12"
              data-ocid="leaderboard-empty"
            >
              <span className="text-4xl">🦆</span>
              <p className="font-display font-bold text-lg text-white text-center">
                No scores yet!
              </p>
              <p
                className="font-mono text-sm text-center"
                style={{ color: "rgba(255,255,255,0.45)" }}
              >
                Be the first to hunt some ducks!
              </p>
            </div>
          ) : (
            entries.map((entry) => (
              <LeaderboardRow
                key={`lb-${entry.player.toText()}-${Number(entry.rank)}`}
                entry={entry}
                isCurrentPlayer={
                  isAuthenticated &&
                  !!currentPlayerPrincipal &&
                  entry.player.toText() === currentPlayerPrincipal
                }
                index={Number(entry.rank) - 1}
              />
            ))
          )}
        </div>

        {/* Footer — login prompt if not authenticated */}
        {!isAuthenticated && (
          <div
            className="px-5 py-4 shrink-0"
            style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}
          >
            <motion.button
              data-ocid="btn-login-leaderboard"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={login}
              className="w-full py-3 rounded-xl font-display font-bold text-base flex items-center justify-center gap-2"
              style={{
                background: "rgba(79,131,255,0.2)",
                border: "1px solid rgba(79,131,255,0.4)",
                color: "#7ab4ff",
              }}
            >
              <LogIn className="w-4 h-4" />
              LOGIN TO COMPETE
            </motion.button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
