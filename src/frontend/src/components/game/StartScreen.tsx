import {
  Crosshair,
  LogIn,
  Settings,
  Trophy,
  Volume2,
  VolumeX,
} from "lucide-react";
import { motion } from "motion/react";
import type { LeaderboardEntry } from "../../backend.d.ts";

interface StartScreenProps {
  onStart: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  leaderboard: LeaderboardEntry[];
  isAuthenticated: boolean;
  onLogin: () => void;
  onShowLeaderboard: () => void;
  onShowSettings: () => void;
}

const DUCK_TYPE_GUIDE = [
  { label: "Regular", pts: "10 pts", color: "#8bc34a" },
  { label: "Fast", pts: "25 pts", color: "#ce93d8" },
  { label: "Golden", pts: "50 pts +5s", color: "#ffd700" },
];

export default function StartScreen({
  onStart,
  isMuted,
  onToggleMute,
  leaderboard,
  isAuthenticated,
  onLogin,
  onShowLeaderboard,
  onShowSettings,
}: StartScreenProps) {
  return (
    <div
      className="absolute inset-0 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.35)" }}
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 24 }}
        className="flex flex-col items-center gap-5 max-w-sm w-full mx-4"
      >
        {/* Title Card */}
        <div
          className="w-full rounded-2xl px-8 pt-8 pb-6 flex flex-col items-center gap-3"
          style={{
            background: "rgba(20,30,48,0.92)",
            boxShadow: "0 8px 40px rgba(0,0,0,0.5)",
            border: "2px solid rgba(255,255,255,0.12)",
          }}
        >
          <div className="text-3xl">🦆🦆 ✨🦆</div>
          <h1
            className="font-display font-black text-4xl text-center leading-tight"
            style={{
              color: "#ffd700",
              textShadow:
                "0 3px 12px rgba(0,0,0,0.5), 0 0 30px rgba(255,215,0,0.4)",
            }}
          >
            DUCK HUNT
            <br />
            <span style={{ color: "#ff6b35" }}>MANIA</span>
          </h1>
          <p
            className="font-mono text-sm text-center"
            style={{ color: "rgba(255,255,255,0.6)" }}
          >
            60 seconds • Shoot for the top score!
          </p>

          {/* Duck type guide */}
          <div className="w-full mt-2 grid grid-cols-3 gap-2">
            {DUCK_TYPE_GUIDE.map((item) => (
              <div
                key={item.label}
                className="rounded-lg p-2 flex flex-col items-center gap-0.5"
                style={{ background: "rgba(255,255,255,0.07)" }}
              >
                <span
                  className="font-mono text-xs font-bold"
                  style={{ color: item.color }}
                >
                  {item.label}
                </span>
                <span
                  className="font-mono text-xs"
                  style={{ color: "rgba(255,255,255,0.55)" }}
                >
                  {item.pts}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Start Button */}
        <motion.button
          data-ocid="btn-start-game"
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
          onClick={onStart}
          className="w-full py-5 rounded-2xl font-display font-black text-2xl text-black tracking-wide"
          style={{
            background: "linear-gradient(135deg, #ffd700 0%, #ff8c00 100%)",
            boxShadow: "0 6px 24px rgba(255,180,0,0.5)",
            border: "3px solid rgba(255,255,255,0.3)",
          }}
        >
          <span className="flex items-center justify-center gap-2">
            <Crosshair className="w-6 h-6" />
            START
          </span>
        </motion.button>

        {/* Leaderboard preview */}
        {leaderboard.length > 0 && (
          <div
            className="w-full rounded-xl px-4 py-3"
            style={{
              background: "rgba(20,30,48,0.88)",
              border: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            <div className="flex items-center gap-2 mb-2">
              <Trophy className="w-4 h-4" style={{ color: "#ffd700" }} />
              <span
                className="font-mono text-xs font-bold"
                style={{ color: "#ffd700" }}
              >
                TOP SCORES
              </span>
            </div>
            {leaderboard.slice(0, 5).map((entry) => (
              <div
                key={`lb-${Number(entry.rank)}`}
                className="flex items-center justify-between py-1"
              >
                <span
                  className="font-mono text-xs"
                  style={{
                    color:
                      Number(entry.rank) === 1
                        ? "#ffd700"
                        : "rgba(255,255,255,0.6)",
                  }}
                >
                  #{Number(entry.rank)} {entry.displayName ?? "Anonymous"}
                </span>
                <span
                  className="font-mono text-xs font-bold"
                  style={{ color: "#fff" }}
                >
                  {Number(entry.score).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Bottom row: Auth + Leaderboard + Settings + Mute */}
        <div className="flex gap-2.5 w-full">
          {!isAuthenticated && (
            <motion.button
              data-ocid="btn-login"
              whileTap={{ scale: 0.96 }}
              onClick={onLogin}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl font-display font-bold text-sm"
              style={{
                background: "rgba(79,131,255,0.2)",
                border: "1px solid rgba(79,131,255,0.4)",
                color: "#7ab4ff",
              }}
            >
              <LogIn className="w-4 h-4" />
              Login
            </motion.button>
          )}

          <motion.button
            data-ocid="btn-show-leaderboard"
            whileTap={{ scale: 0.96 }}
            onClick={onShowLeaderboard}
            className="flex items-center justify-center p-3 rounded-xl"
            style={{
              background: "rgba(255,215,0,0.12)",
              border: "1px solid rgba(255,215,0,0.25)",
              color: "#ffd700",
            }}
            aria-label="Leaderboard"
          >
            <Trophy className="w-5 h-5" />
          </motion.button>

          <motion.button
            data-ocid="btn-show-settings"
            whileTap={{ scale: 0.96 }}
            onClick={onShowSettings}
            className="flex items-center justify-center p-3 rounded-xl"
            style={{
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.12)",
              color: "rgba(255,255,255,0.7)",
            }}
            aria-label="Settings"
          >
            <Settings className="w-5 h-5" />
          </motion.button>

          <button
            type="button"
            data-ocid="btn-mute-start"
            onClick={onToggleMute}
            className="flex items-center justify-center p-3 rounded-xl"
            style={{
              background: "rgba(255,255,255,0.1)",
              border: "1px solid rgba(255,255,255,0.15)",
              color: "rgba(255,255,255,0.7)",
            }}
            aria-label={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted ? (
              <VolumeX className="w-5 h-5" />
            ) : (
              <Volume2 className="w-5 h-5" />
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
