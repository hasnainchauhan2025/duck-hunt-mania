import {
  CheckCircle2,
  Crosshair,
  Heart,
  LogIn,
  Maximize2,
  Medal,
  Minimize2,
  Star,
  Trophy,
  User,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import type { RefObject } from "react";
import type { LeaderboardEntry } from "../../backend.d.ts";
import type { GameMode } from "../../game/types";
import { useFullscreen } from "../../hooks/useFullscreen";
import type {
  DailyChallengeResult,
  DailyChallengeStatusResult,
} from "../../types/extendedBackend";

interface ModeSelectScreenProps {
  onSelectMode: (mode: GameMode) => void;
  onShowProfile: () => void;
  onShowLeaderboard: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  isAuthenticated: boolean;
  onLogin: () => void;
  leaderboard: LeaderboardEntry[];
  dailyChallenge?: DailyChallengeResult | null;
  dailyStatus?: DailyChallengeStatusResult | null;
  onShowDailyChallenge?: () => void;
  /** Ref to the outermost game container for fullscreen targeting */
  containerRef?: RefObject<HTMLElement | null>;
}

interface ModeCard {
  mode: GameMode;
  label: string;
  tagline: string;
  icon: React.ReactNode;
  gradient: string;
  accentColor: string;
  badge?: string;
}

const MODE_CARDS: ModeCard[] = [
  {
    mode: "classic",
    label: "Classic",
    tagline: "60 seconds. Shoot for the top!",
    icon: <Crosshair className="w-7 h-7" />,
    gradient: "linear-gradient(135deg, #ffd700 0%, #ff8c00 100%)",
    accentColor: "#ffd700",
  },
  {
    mode: "survival",
    label: "Survival",
    tagline: "Endless waves. How far can you go?",
    icon: <Heart className="w-7 h-7" />,
    gradient: "linear-gradient(135deg, #ff6b6b 0%, #c2185b 100%)",
    accentColor: "#ff6b6b",
    badge: "New!",
  },
  {
    mode: "challenge",
    label: "Challenge",
    tagline: "Fixed objectives. Earn medals.",
    icon: <Medal className="w-7 h-7" />,
    gradient: "linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)",
    accentColor: "#a78bfa",
    badge: "New!",
  },
];

export default function ModeSelectScreen({
  onSelectMode,
  onShowProfile,
  onShowLeaderboard,
  isMuted,
  onToggleMute,
  isAuthenticated,
  onLogin,
  leaderboard,
  dailyChallenge,
  dailyStatus,
  onShowDailyChallenge,
  containerRef,
}: ModeSelectScreenProps) {
  const isDailyCompleted = dailyStatus?.completed ?? false;
  const { isFullscreen, toggleFullscreen } = useFullscreen(containerRef);

  return (
    <div
      className="absolute inset-0 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.45)", backdropFilter: "blur(4px)" }}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 280, damping: 26 }}
        className="flex flex-col items-center gap-4 max-w-md w-full mx-4"
      >
        {/* Header */}
        <motion.div
          initial={{ y: -12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.05 }}
          className="w-full rounded-2xl px-6 pt-6 pb-4 text-center"
          style={{
            background: "rgba(16,24,40,0.95)",
            border: "2px solid rgba(255,255,255,0.1)",
            boxShadow: "0 8px 40px rgba(0,0,0,0.55)",
          }}
        >
          <div className="text-2xl mb-1">🦆✨🦆</div>
          <h1
            className="font-display font-black text-3xl leading-tight"
            style={{
              color: "#ffd700",
              textShadow:
                "0 2px 10px rgba(0,0,0,0.4), 0 0 24px rgba(255,215,0,0.35)",
            }}
          >
            DUCK HUNT <span style={{ color: "#ff6b35" }}>MANIA</span>
          </h1>
          <p
            className="font-mono text-xs mt-1"
            style={{ color: "rgba(255,255,255,0.5)" }}
          >
            Choose your game mode
          </p>
        </motion.div>

        {/* Mode Cards (3 classic modes) */}
        <div className="w-full grid grid-cols-3 gap-2.5">
          {MODE_CARDS.map((card, i) => (
            <motion.button
              key={card.mode}
              data-ocid={`btn-mode-${card.mode}`}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: 0.1 + i * 0.06,
                type: "spring",
                stiffness: 280,
                damping: 24,
              }}
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onSelectMode(card.mode)}
              className="relative flex flex-col items-start gap-2 rounded-2xl p-3.5 text-left overflow-hidden"
              style={{
                background: "rgba(16,24,40,0.92)",
                border: `1.5px solid ${card.accentColor}40`,
                boxShadow: "0 4px 20px rgba(0,0,0,0.4)",
              }}
            >
              {/* Glow accent bar */}
              <div
                className="absolute top-0 left-0 right-0 h-0.5 rounded-t-2xl"
                style={{ background: card.gradient }}
              />
              {/* Badge */}
              {card.badge && (
                <div
                  className="absolute top-2 right-2 font-mono font-bold px-1.5 py-0.5 rounded"
                  style={{
                    background: card.gradient,
                    color: "#000",
                    fontSize: "0.58rem",
                  }}
                >
                  {card.badge}
                </div>
              )}
              {/* Icon */}
              <div
                className="flex items-center justify-center w-10 h-10 rounded-xl"
                style={{
                  background: `${card.accentColor}18`,
                  color: card.accentColor,
                  border: `1px solid ${card.accentColor}30`,
                }}
              >
                {card.icon}
              </div>
              {/* Labels */}
              <div>
                <div
                  className="font-display font-black text-sm leading-tight"
                  style={{ color: card.accentColor }}
                >
                  {card.label}
                </div>
                <div
                  className="font-mono text-xs mt-0.5 leading-snug"
                  style={{
                    color: "rgba(255,255,255,0.5)",
                    fontSize: "0.65rem",
                  }}
                >
                  {card.tagline}
                </div>
              </div>
            </motion.button>
          ))}
        </div>

        {/* Daily Challenge Card */}
        <motion.button
          data-ocid="btn-mode-daily"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            delay: 0.28,
            type: "spring",
            stiffness: 280,
            damping: 24,
          }}
          whileHover={{ scale: 1.015, y: -1 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onShowDailyChallenge?.() ?? onSelectMode("daily")}
          className="relative w-full flex items-center gap-4 rounded-2xl px-4 py-3.5 text-left overflow-hidden"
          style={{
            background: "rgba(16,24,40,0.92)",
            border: "1.5px solid rgba(6,182,212,0.35)",
            boxShadow:
              "0 4px 20px rgba(0,0,0,0.4), 0 0 24px rgba(6,182,212,0.08)",
          }}
        >
          {/* Accent bar */}
          <div
            className="absolute top-0 left-0 right-0 h-0.5 rounded-t-2xl"
            style={{
              background: "linear-gradient(90deg, #06b6d4 0%, #0284c7 100%)",
            }}
          />

          {/* Icon */}
          <div
            className="flex-shrink-0 flex items-center justify-center w-12 h-12 rounded-xl"
            style={{
              background: "rgba(6,182,212,0.15)",
              color: "#38bdf8",
              border: "1px solid rgba(6,182,212,0.3)",
            }}
          >
            <Zap className="w-6 h-6" />
          </div>

          {/* Text */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span
                className="font-display font-black text-base leading-tight"
                style={{ color: "#38bdf8" }}
              >
                Daily Challenge
              </span>
              {isDailyCompleted && (
                <div
                  className="flex items-center gap-1 rounded-full px-2 py-0.5"
                  style={{
                    background: "rgba(34,197,94,0.18)",
                    border: "1px solid rgba(34,197,94,0.35)",
                  }}
                >
                  <CheckCircle2
                    className="w-3 h-3"
                    style={{ color: "#4ade80" }}
                  />
                  <span
                    className="font-mono font-bold"
                    style={{ color: "#4ade80", fontSize: "0.62rem" }}
                  >
                    DONE
                  </span>
                </div>
              )}
              {!isDailyCompleted && (
                <div
                  className="rounded font-mono font-bold px-1.5 py-0.5"
                  style={{
                    background:
                      "linear-gradient(135deg, #06b6d4 0%, #0284c7 100%)",
                    color: "#000",
                    fontSize: "0.58rem",
                  }}
                >
                  TODAY!
                </div>
              )}
            </div>
            {dailyChallenge ? (
              <div
                className="font-mono text-xs mt-0.5 leading-snug truncate"
                style={{ color: "rgba(255,255,255,0.55)" }}
              >
                {dailyChallenge.name} — {dailyChallenge.description}
              </div>
            ) : (
              <div
                className="font-mono text-xs mt-0.5"
                style={{ color: "rgba(255,255,255,0.4)" }}
              >
                One mission. Resets every day at midnight UTC.
              </div>
            )}
          </div>

          {/* Chevron */}
          <div
            className="flex-shrink-0 font-mono text-lg"
            style={{ color: "#38bdf8", opacity: 0.7 }}
          >
            →
          </div>
        </motion.button>

        {/* Top score preview */}
        {leaderboard.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.36 }}
            className="w-full rounded-xl px-4 py-3"
            style={{
              background: "rgba(16,24,40,0.88)",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            <div className="flex items-center gap-2 mb-2">
              <Trophy className="w-3.5 h-3.5" style={{ color: "#ffd700" }} />
              <span
                className="font-mono text-xs font-bold"
                style={{ color: "#ffd700" }}
              >
                TOP CLASSIC SCORES
              </span>
            </div>
            <div className="flex flex-col gap-1">
              {leaderboard.slice(0, 3).map((entry) => (
                <div
                  key={`lb-${Number(entry.rank)}`}
                  className="flex items-center justify-between"
                >
                  <span
                    className="font-mono text-xs"
                    style={{
                      color:
                        Number(entry.rank) === 1
                          ? "#ffd700"
                          : "rgba(255,255,255,0.55)",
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
          </motion.div>
        )}

        {/* Bottom actions */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.42 }}
          className="flex gap-2 w-full"
        >
          {!isAuthenticated ? (
            <motion.button
              data-ocid="btn-login-mode-select"
              whileTap={{ scale: 0.96 }}
              onClick={onLogin}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl font-display font-bold text-sm"
              style={{
                background: "rgba(79,131,255,0.18)",
                border: "1px solid rgba(79,131,255,0.35)",
                color: "#7ab4ff",
              }}
            >
              <LogIn className="w-4 h-4" />
              Login
            </motion.button>
          ) : (
            <motion.button
              data-ocid="btn-profile"
              whileTap={{ scale: 0.96 }}
              onClick={onShowProfile}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl font-display font-bold text-sm"
              style={{
                background: "rgba(79,131,255,0.18)",
                border: "1px solid rgba(79,131,255,0.35)",
                color: "#7ab4ff",
              }}
            >
              <User className="w-4 h-4" />
              Profile
            </motion.button>
          )}

          <motion.button
            data-ocid="btn-leaderboard-mode-select"
            whileTap={{ scale: 0.96 }}
            onClick={onShowLeaderboard}
            className="flex items-center justify-center p-3 rounded-xl"
            style={{
              background: "rgba(255,215,0,0.1)",
              border: "1px solid rgba(255,215,0,0.22)",
              color: "#ffd700",
            }}
            aria-label="Leaderboard"
          >
            <Trophy className="w-5 h-5" />
          </motion.button>

          <motion.button
            data-ocid="btn-achievements-mode-select"
            whileTap={{ scale: 0.96 }}
            onClick={onShowProfile}
            className="flex items-center justify-center p-3 rounded-xl"
            style={{
              background: "rgba(255,215,0,0.08)",
              border: "1px solid rgba(255,215,0,0.18)",
              color: "#a78bfa",
            }}
            aria-label="Achievements"
          >
            <Star className="w-5 h-5" />
          </motion.button>

          <button
            type="button"
            data-ocid="btn-mute-mode-select"
            onClick={onToggleMute}
            className="flex items-center justify-center p-3 rounded-xl"
            style={{
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.12)",
              color: "rgba(255,255,255,0.65)",
            }}
            aria-label={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted ? (
              <VolumeX className="w-5 h-5" />
            ) : (
              <Volume2 className="w-5 h-5" />
            )}
          </button>

          <button
            type="button"
            data-ocid="btn-fullscreen-mode-select"
            onClick={toggleFullscreen}
            className="flex items-center justify-center p-3 rounded-xl"
            style={{
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.12)",
              color: "rgba(255,255,255,0.65)",
            }}
            aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          >
            {isFullscreen ? (
              <Minimize2 className="w-5 h-5" />
            ) : (
              <Maximize2 className="w-5 h-5" />
            )}
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
}
