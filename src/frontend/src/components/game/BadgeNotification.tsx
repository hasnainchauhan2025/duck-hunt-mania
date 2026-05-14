import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef } from "react";
import { useGameStore } from "../../game/store";
import type { BadgeId } from "../../game/types";

// ─── Badge metadata ────────────────────────────────────────────────────────────

const BADGE_INFO: Record<
  BadgeId,
  {
    name: string;
    description: string;
    emoji: string;
    color: string;
    glowColor: string;
  }
> = {
  first_duck: {
    name: "First Blood",
    description: "Hit your first duck!",
    emoji: "🦆",
    color: "#8bc34a",
    glowColor: "rgba(139,195,74,0.4)",
  },
  combo_master: {
    name: "Combo Master",
    description: "Achieve a 5x combo!",
    emoji: "⚡",
    color: "#ffd700",
    glowColor: "rgba(255,215,0,0.4)",
  },
  golden_hunter: {
    name: "Golden Hunter",
    description: "Hit 5 golden ducks!",
    emoji: "🥇",
    color: "#ff9800",
    glowColor: "rgba(255,152,0,0.4)",
  },
  sharpshooter: {
    name: "Sharpshooter",
    description: "90%+ accuracy in a game!",
    emoji: "🎯",
    color: "#ef5350",
    glowColor: "rgba(239,83,80,0.4)",
  },
  survival_wave_5: {
    name: "Wave Rider",
    description: "Survive to wave 5!",
    emoji: "🛡️",
    color: "#42a5f5",
    glowColor: "rgba(66,165,245,0.4)",
  },
  survival_wave_10: {
    name: "Wave Master",
    description: "Survive to wave 10!",
    emoji: "🔱",
    color: "#7c3aed",
    glowColor: "rgba(124,58,237,0.4)",
  },
  challenge_bronze: {
    name: "Bronze Glory",
    description: "Earn a bronze medal!",
    emoji: "🥉",
    color: "#cd7f32",
    glowColor: "rgba(205,127,50,0.4)",
  },
  challenge_gold: {
    name: "Gold Champion",
    description: "Earn a gold medal!",
    emoji: "🏆",
    color: "#ffd700",
    glowColor: "rgba(255,215,0,0.4)",
  },
  daily_streak_3: {
    name: "On Fire",
    description: "Complete 3 daily challenges!",
    emoji: "🔥",
    color: "#ff6b35",
    glowColor: "rgba(255,107,53,0.4)",
  },
  daily_streak_7: {
    name: "Dedicated Hunter",
    description: "Complete 7 daily challenges!",
    emoji: "💫",
    color: "#e91e63",
    glowColor: "rgba(233,30,99,0.4)",
  },
  high_scorer: {
    name: "High Scorer",
    description: "Reach 10,000 points!",
    emoji: "💎",
    color: "#26c6da",
    glowColor: "rgba(38,198,218,0.4)",
  },
  perfectionist: {
    name: "Perfectionist",
    description: "0 ducks escaped in a game!",
    emoji: "✨",
    color: "#ce93d8",
    glowColor: "rgba(206,147,216,0.4)",
  },
};

const DISPLAY_DURATION_MS = 3200;

// ─── Individual notification ──────────────────────────────────────────────────

function BadgeToast({
  badgeId,
  index,
}: {
  badgeId: BadgeId;
  index: number;
}) {
  const info = BADGE_INFO[badgeId] ?? {
    name: badgeId,
    description: "Badge unlocked!",
    emoji: "⭐",
    color: "#ffd700",
    glowColor: "rgba(255,215,0,0.4)",
  };

  return (
    <motion.div
      key={badgeId}
      initial={{ x: 80, opacity: 0, scale: 0.85 }}
      animate={{ x: 0, opacity: 1, scale: 1 }}
      exit={{ x: 80, opacity: 0, scale: 0.85 }}
      transition={{
        type: "spring",
        stiffness: 340,
        damping: 26,
        delay: index * 0.12,
      }}
      className="flex items-center gap-3 px-4 py-3 rounded-2xl"
      style={{
        background: "rgba(14,20,38,0.97)",
        border: `1.5px solid ${info.color}55`,
        boxShadow: `0 4px 32px rgba(0,0,0,0.6), 0 0 20px ${info.glowColor}`,
        minWidth: "240px",
        maxWidth: "280px",
      }}
    >
      {/* Animated emoji icon */}
      <motion.div
        animate={{ rotate: [0, -12, 12, -6, 6, 0], scale: [1, 1.2, 1] }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="w-11 h-11 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
        style={{
          background: `${info.color}18`,
          border: `1px solid ${info.color}40`,
        }}
      >
        {info.emoji}
      </motion.div>

      {/* Text */}
      <div className="flex-1 min-w-0">
        <div
          className="font-mono text-xs font-bold uppercase tracking-wider mb-0.5"
          style={{ color: info.color, opacity: 0.85 }}
        >
          Badge Unlocked!
        </div>
        <div
          className="font-display font-black text-sm leading-tight"
          style={{ color: "#fff" }}
        >
          {info.name}
        </div>
        <div
          className="font-mono text-xs leading-snug mt-0.5 truncate"
          style={{ color: "rgba(255,255,255,0.5)" }}
        >
          {info.description}
        </div>
      </div>

      {/* Shimmer accent line */}
      <motion.div
        className="absolute bottom-0 left-0 right-0 h-0.5 rounded-b-2xl"
        style={{
          background: `linear-gradient(90deg, transparent, ${info.color}, transparent)`,
        }}
        animate={{ opacity: [0.4, 1, 0.4] }}
        transition={{ duration: 1.5, repeat: Number.POSITIVE_INFINITY }}
      />
    </motion.div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function BadgeNotification() {
  const newlyUnlockedBadges = useGameStore((s) => s.newlyUnlockedBadges);
  const clearUnlockedBadges = useGameStore((s) => s.clearUnlockedBadges);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (newlyUnlockedBadges.length === 0) return;

    // Auto-dismiss after display duration
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(
      () => {
        clearUnlockedBadges();
      },
      DISPLAY_DURATION_MS + newlyUnlockedBadges.length * 120,
    );

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [newlyUnlockedBadges, clearUnlockedBadges]);

  if (newlyUnlockedBadges.length === 0) return null;

  return (
    <div
      data-ocid="badge-notification-container"
      className="absolute top-16 right-3 z-50 flex flex-col gap-2 pointer-events-none"
      style={{ maxWidth: "280px" }}
    >
      <AnimatePresence mode="popLayout">
        {newlyUnlockedBadges.map((badgeId, i) => (
          <BadgeToast key={badgeId} badgeId={badgeId} index={i} />
        ))}
      </AnimatePresence>
    </div>
  );
}
