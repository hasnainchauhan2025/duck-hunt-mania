import {
  ArrowLeft,
  Check,
  Crosshair,
  Edit2,
  Lock,
  Shield,
  Star,
  Target,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { BadgeId, MedalType } from "../../game/types";
import {
  useChallengeMedals,
  usePlayerBadges,
  usePlayerProfile,
  useSetDisplayName,
} from "../../hooks/useQueries";

interface ProfileScreenProps {
  onBack: () => void;
  isAuthenticated: boolean;
  onLogin: () => void;
}

// ─── Badge metadata ────────────────────────────────────────────────────────────

const BADGE_META: Record<
  BadgeId,
  { emoji: string; color: string; bgColor: string; borderColor: string }
> = {
  first_duck: {
    emoji: "🦆",
    color: "#8bc34a",
    bgColor: "rgba(139,195,74,0.12)",
    borderColor: "rgba(139,195,74,0.3)",
  },
  combo_master: {
    emoji: "⚡",
    color: "#ffd700",
    bgColor: "rgba(255,215,0,0.12)",
    borderColor: "rgba(255,215,0,0.3)",
  },
  golden_hunter: {
    emoji: "🥇",
    color: "#ff9800",
    bgColor: "rgba(255,152,0,0.12)",
    borderColor: "rgba(255,152,0,0.3)",
  },
  sharpshooter: {
    emoji: "🎯",
    color: "#ef5350",
    bgColor: "rgba(239,83,80,0.12)",
    borderColor: "rgba(239,83,80,0.3)",
  },
  survival_wave_5: {
    emoji: "🛡️",
    color: "#42a5f5",
    bgColor: "rgba(66,165,245,0.12)",
    borderColor: "rgba(66,165,245,0.3)",
  },
  survival_wave_10: {
    emoji: "🔱",
    color: "#7c3aed",
    bgColor: "rgba(124,58,237,0.12)",
    borderColor: "rgba(124,58,237,0.3)",
  },
  challenge_bronze: {
    emoji: "🥉",
    color: "#cd7f32",
    bgColor: "rgba(205,127,50,0.12)",
    borderColor: "rgba(205,127,50,0.3)",
  },
  challenge_gold: {
    emoji: "🏆",
    color: "#ffd700",
    bgColor: "rgba(255,215,0,0.12)",
    borderColor: "rgba(255,215,0,0.3)",
  },
  daily_streak_3: {
    emoji: "🔥",
    color: "#ff6b35",
    bgColor: "rgba(255,107,53,0.12)",
    borderColor: "rgba(255,107,53,0.3)",
  },
  daily_streak_7: {
    emoji: "💫",
    color: "#e91e63",
    bgColor: "rgba(233,30,99,0.12)",
    borderColor: "rgba(233,30,99,0.3)",
  },
  high_scorer: {
    emoji: "💎",
    color: "#26c6da",
    bgColor: "rgba(38,198,218,0.12)",
    borderColor: "rgba(38,198,218,0.3)",
  },
  perfectionist: {
    emoji: "✨",
    color: "#ce93d8",
    bgColor: "rgba(206,147,216,0.12)",
    borderColor: "rgba(206,147,216,0.3)",
  },
};

const MEDAL_ICONS: Record<MedalType, { emoji: string; color: string }> = {
  none: { emoji: "—", color: "rgba(255,255,255,0.2)" },
  bronze: { emoji: "🥉", color: "#cd7f32" },
  silver: { emoji: "🥈", color: "#aaa9ad" },
  gold: { emoji: "🥇", color: "#ffd700" },
};

const CHALLENGE_NAMES: Record<string, string> = {
  ch_shoot_50: "Duck Blitz",
  ch_score_2000: "Point Hunter",
  ch_combo_5: "Combo King",
  ch_no_escape: "Perfect Guard",
  ch_golden_3: "Golden Streak",
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: string | number;
  color: string;
}) {
  return (
    <div
      className="rounded-xl p-3 flex flex-col gap-0.5"
      style={{ background: "rgba(255,255,255,0.05)" }}
    >
      <span
        className="font-mono text-xs"
        style={{ color: "rgba(255,255,255,0.45)" }}
      >
        {label}
      </span>
      <span
        className="font-display font-black text-lg leading-none"
        style={{ color }}
      >
        {value}
      </span>
    </div>
  );
}

function SectionCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl px-5 py-4 ${className}`}
      style={{
        background: "rgba(16,24,40,0.96)",
        border: "1px solid rgba(255,255,255,0.08)",
      }}
    >
      {children}
    </div>
  );
}

function SectionTitle({
  icon,
  label,
  badge,
}: {
  icon?: React.ReactNode;
  label: string;
  badge?: string;
}) {
  return (
    <div className="flex items-center gap-2 mb-3">
      {icon}
      <h3
        className="font-display font-black text-sm"
        style={{ color: "rgba(255,255,255,0.6)" }}
      >
        {label}
      </h3>
      {badge && (
        <span
          className="font-mono text-xs ml-auto"
          style={{ color: "rgba(255,255,255,0.4)" }}
        >
          {badge}
        </span>
      )}
    </div>
  );
}

// ─── Edit Name Modal ──────────────────────────────────────────────────────────

function EditNameModal({
  currentName,
  onClose,
  onSave,
  isSaving,
}: {
  currentName: string;
  onClose: () => void;
  onSave: (name: string) => void;
  isSaving: boolean;
}) {
  const [value, setValue] = useState(currentName);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.75)" }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ type: "spring", stiffness: 320, damping: 26 }}
        className="w-full max-w-xs rounded-2xl px-6 py-5"
        style={{
          background: "rgba(16,24,40,0.99)",
          border: "2px solid rgba(255,255,255,0.12)",
          boxShadow: "0 16px 60px rgba(0,0,0,0.7)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3
          className="font-display font-black text-lg mb-4"
          style={{ color: "#fff" }}
        >
          Edit Display Name
        </h3>
        <div className="relative mb-4">
          <input
            data-ocid="input-display-name"
            type="text"
            value={value}
            maxLength={20}
            // biome-ignore lint/a11y/noAutofocus: input should focus immediately when modal opens
            autoFocus
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && value.trim()) onSave(value.trim());
              if (e.key === "Escape") onClose();
            }}
            className="w-full rounded-xl px-4 py-3 font-mono text-sm outline-none"
            placeholder="Enter display name..."
            style={{
              background: "rgba(255,255,255,0.07)",
              border: "1px solid rgba(255,255,255,0.18)",
              color: "#fff",
            }}
          />
          <span
            className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs"
            style={{ color: "rgba(255,255,255,0.35)" }}
          >
            {value.length}/20
          </span>
        </div>
        <div className="flex gap-2">
          <motion.button
            data-ocid="btn-cancel-name"
            whileTap={{ scale: 0.96 }}
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl font-display font-bold text-sm flex items-center justify-center gap-1.5"
            style={{
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.12)",
              color: "rgba(255,255,255,0.6)",
            }}
          >
            <X className="w-4 h-4" />
            Cancel
          </motion.button>
          <motion.button
            data-ocid="btn-save-name"
            whileTap={{ scale: 0.96 }}
            disabled={!value.trim() || isSaving}
            onClick={() => value.trim() && onSave(value.trim())}
            className="flex-1 py-2.5 rounded-xl font-display font-bold text-sm flex items-center justify-center gap-1.5"
            style={{
              background: value.trim()
                ? "linear-gradient(135deg, #7ab4ff 0%, #4f83ff 100%)"
                : "rgba(255,255,255,0.05)",
              color: value.trim() ? "#000" : "rgba(255,255,255,0.3)",
              cursor: value.trim() ? "pointer" : "not-allowed",
            }}
          >
            <Check className="w-4 h-4" />
            {isSaving ? "Saving..." : "Save"}
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function ProfileScreen({
  onBack,
  isAuthenticated,
  onLogin,
}: ProfileScreenProps) {
  const [showEditName, setShowEditName] = useState(false);

  const { data: profile, isLoading: profileLoading } = usePlayerProfile();
  const { data: badges, isLoading: badgesLoading } = usePlayerBadges();
  const { data: medals } = useChallengeMedals();
  const setDisplayName = useSetDisplayName();

  const isLoading = profileLoading || badgesLoading;
  const unlockedBadges = badges?.filter((b) => b.unlockedAt !== null) ?? [];
  const lockedBadges = badges?.filter((b) => b.unlockedAt === null) ?? [];

  const handleSaveName = async (name: string) => {
    await setDisplayName.mutateAsync(name);
    setShowEditName(false);
  };

  return (
    <>
      <div
        className="absolute inset-0 flex items-center justify-center p-3 overflow-y-auto"
        style={{ background: "rgba(0,0,0,0.65)", backdropFilter: "blur(8px)" }}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 16 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 280, damping: 24 }}
          className="w-full max-w-sm flex flex-col gap-3 my-4"
        >
          {/* Header */}
          <div
            className="rounded-2xl px-5 py-4 flex items-center gap-3"
            style={{
              background: "rgba(16,24,40,0.96)",
              border: "2px solid rgba(255,255,255,0.1)",
              boxShadow: "0 8px 40px rgba(0,0,0,0.55)",
            }}
          >
            <motion.button
              data-ocid="btn-profile-back"
              whileTap={{ scale: 0.95 }}
              onClick={onBack}
              className="p-2 rounded-xl flex-shrink-0"
              style={{
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.12)",
                color: "rgba(255,255,255,0.7)",
              }}
              aria-label="Back"
            >
              <ArrowLeft className="w-5 h-5" />
            </motion.button>

            <div className="flex-1 min-w-0">
              <h2
                className="font-display font-black text-xl"
                style={{ color: "#ffd700" }}
              >
                PLAYER PROFILE
              </h2>
              <p
                className="font-mono text-xs truncate"
                style={{ color: "rgba(255,255,255,0.5)" }}
              >
                {isAuthenticated
                  ? (profile?.displayName ?? "Anonymous Hunter")
                  : "Login to track your stats"}
              </p>
            </div>

            {isAuthenticated && profile && (
              <motion.button
                data-ocid="btn-edit-name"
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowEditName(true)}
                className="p-2 rounded-xl flex-shrink-0"
                style={{
                  background: "rgba(122,180,255,0.1)",
                  border: "1px solid rgba(122,180,255,0.25)",
                  color: "#7ab4ff",
                }}
                aria-label="Edit display name"
              >
                <Edit2 className="w-4 h-4" />
              </motion.button>
            )}
          </div>

          {/* Not authenticated */}
          {!isAuthenticated ? (
            <SectionCard>
              <div className="flex flex-col items-center gap-4 py-4 text-center">
                <Star className="w-12 h-12" style={{ color: "#ffd700" }} />
                <div>
                  <h3
                    className="font-display font-black text-lg"
                    style={{ color: "#fff" }}
                  >
                    Track Your Progress
                  </h3>
                  <p
                    className="font-mono text-xs mt-1"
                    style={{ color: "rgba(255,255,255,0.5)" }}
                  >
                    Login with Internet Identity to save stats, earn badges, and
                    compete on leaderboards.
                  </p>
                </div>
                <motion.button
                  data-ocid="btn-login-profile"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={onLogin}
                  className="w-full py-3 rounded-xl font-display font-bold text-sm"
                  style={{
                    background:
                      "linear-gradient(135deg, #7ab4ff 0%, #4f83ff 100%)",
                    color: "#000",
                  }}
                >
                  LOGIN WITH INTERNET IDENTITY
                </motion.button>
              </div>
            </SectionCard>
          ) : isLoading ? (
            <SectionCard>
              <div className="flex items-center justify-center py-8">
                <div className="flex gap-1.5">
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{
                        duration: 1.2,
                        repeat: Number.POSITIVE_INFINITY,
                        delay: i * 0.2,
                      }}
                      className="w-2 h-2 rounded-full"
                      style={{ background: "#ffd700" }}
                    />
                  ))}
                </div>
              </div>
            </SectionCard>
          ) : (
            <>
              {/* Stats grid */}
              {profile && (
                <SectionCard>
                  <SectionTitle
                    icon={
                      <Target
                        className="w-4 h-4"
                        style={{ color: "#ff6b6b" }}
                      />
                    }
                    label="STATS"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <StatCard
                      label="Gold Medals"
                      value={Number(profile.challengeGoldMedals)}
                      color="#ffd700"
                    />
                    <StatCard
                      label="Games Played"
                      value={Number(profile.totalGamesPlayed)}
                      color="#fff"
                    />
                    <StatCard
                      label="Classic High Score"
                      value={Number(profile.bestClassicScore).toLocaleString()}
                      color="#facc15"
                    />
                    <StatCard
                      label="Best Wave"
                      value={`Wave ${Number(profile.bestSurvivalWave)}`}
                      color="#ff6b6b"
                    />
                    <StatCard
                      label="Peak Combo"
                      value={`x${Number(profile.bestCombo)}`}
                      color="#a78bfa"
                    />
                    <StatCard
                      label="Ducks Hit"
                      value={Number(profile.totalDucksHit)}
                      color="#8bc34a"
                    />
                    <StatCard
                      label="Golden Ducks"
                      value={Number(profile.totalGoldenHit)}
                      color="#ff9800"
                    />
                    <StatCard
                      label="Daily Wins"
                      value={Number(profile.dailyChallengesCompleted)}
                      color="#38bdf8"
                    />
                  </div>
                </SectionCard>
              )}

              {/* Achievement Badges */}
              {badges && (
                <SectionCard>
                  <SectionTitle
                    icon={
                      <Star className="w-4 h-4" style={{ color: "#ffd700" }} />
                    }
                    label="ACHIEVEMENT BADGES"
                    badge={`${unlockedBadges.length}/${badges.length}`}
                  />

                  {/* Unlocked badges */}
                  {unlockedBadges.length > 0 && (
                    <div className="grid grid-cols-3 gap-2 mb-3">
                      {unlockedBadges.map((badge, i) => {
                        const meta =
                          BADGE_META[badge.id as BadgeId] ??
                          BADGE_META.first_duck;
                        const unlockDate = badge.unlockedAt
                          ? new Date(
                              Number(badge.unlockedAt) / 1_000_000,
                            ).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                            })
                          : null;
                        return (
                          <motion.div
                            key={badge.id}
                            data-ocid={`badge-${badge.id}`}
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: i * 0.04 }}
                            className="flex flex-col items-center gap-1 rounded-xl p-2.5 text-center"
                            style={{
                              background: meta.bgColor,
                              border: `1px solid ${meta.borderColor}`,
                            }}
                          >
                            <div
                              className="w-9 h-9 rounded-full flex items-center justify-center text-xl"
                              style={{
                                background: `${meta.bgColor}`,
                                border: `1px solid ${meta.borderColor}`,
                              }}
                            >
                              {meta.emoji}
                            </div>
                            <span
                              className="font-display font-bold text-xs leading-tight"
                              style={{ color: meta.color }}
                            >
                              {badge.name}
                            </span>
                            <span
                              className="font-mono leading-tight"
                              style={{
                                color: "rgba(255,255,255,0.4)",
                                fontSize: "0.58rem",
                              }}
                            >
                              {badge.description}
                            </span>
                            {unlockDate && (
                              <span
                                className="font-mono"
                                style={{
                                  color: meta.color,
                                  fontSize: "0.55rem",
                                  opacity: 0.75,
                                }}
                              >
                                {unlockDate}
                              </span>
                            )}
                          </motion.div>
                        );
                      })}
                    </div>
                  )}

                  {/* Locked badges */}
                  {lockedBadges.length > 0 && (
                    <>
                      <h4
                        className="font-mono text-xs mb-2"
                        style={{ color: "rgba(255,255,255,0.3)" }}
                      >
                        LOCKED ({lockedBadges.length})
                      </h4>
                      <div className="grid grid-cols-3 gap-2">
                        {lockedBadges.map((badge) => (
                          <div
                            key={badge.id}
                            data-ocid={`badge-locked-${badge.id}`}
                            className="flex flex-col items-center gap-1 rounded-xl p-2.5 text-center"
                            style={{
                              background: "rgba(255,255,255,0.03)",
                              border: "1px solid rgba(255,255,255,0.08)",
                            }}
                          >
                            <div
                              className="w-9 h-9 rounded-full flex items-center justify-center"
                              style={{
                                background: "rgba(255,255,255,0.05)",
                              }}
                            >
                              <Lock
                                className="w-4 h-4"
                                style={{ color: "rgba(255,255,255,0.2)" }}
                              />
                            </div>
                            <span
                              className="font-display font-bold text-xs leading-tight"
                              style={{ color: "rgba(255,255,255,0.3)" }}
                            >
                              {badge.name}
                            </span>
                            <span
                              className="font-mono leading-tight"
                              style={{
                                color: "rgba(255,255,255,0.2)",
                                fontSize: "0.58rem",
                              }}
                            >
                              {badge.description}
                            </span>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </SectionCard>
              )}

              {/* Challenge Medals */}
              {medals && medals.length > 0 && (
                <SectionCard>
                  <SectionTitle
                    icon={
                      <Shield
                        className="w-4 h-4"
                        style={{ color: "#a78bfa" }}
                      />
                    }
                    label="CHALLENGE MEDALS"
                  />
                  <div className="flex flex-col gap-2">
                    {medals.slice(0, 5).map((m) => {
                      const medal =
                        MEDAL_ICONS[m.medal as MedalType] ?? MEDAL_ICONS.none;
                      const name =
                        CHALLENGE_NAMES[m.challengeId] ?? m.challengeId;
                      return (
                        <div
                          key={m.challengeId}
                          data-ocid={`medal-${m.challengeId}`}
                          className="flex items-center justify-between px-3 py-2 rounded-xl"
                          style={{ background: "rgba(255,255,255,0.04)" }}
                        >
                          <span
                            className="font-mono text-xs"
                            style={{ color: "rgba(255,255,255,0.7)" }}
                          >
                            {name}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className="text-base">{medal.emoji}</span>
                            <span
                              className="font-display font-bold text-xs capitalize"
                              style={{ color: medal.color }}
                            >
                              {m.medal === "none" ? "—" : m.medal}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </SectionCard>
              )}

              {/* Daily History placeholder — shows when profile loaded but no medals yet */}
              {profile && (
                <SectionCard>
                  <SectionTitle
                    icon={
                      <Crosshair
                        className="w-4 h-4"
                        style={{ color: "#38bdf8" }}
                      />
                    }
                    label="DAILY CHALLENGE HISTORY"
                  />
                  {Number(profile.dailyChallengesCompleted) === 0 ? (
                    <div
                      className="text-center py-4 font-mono text-xs"
                      style={{ color: "rgba(255,255,255,0.35)" }}
                    >
                      No daily challenges completed yet.
                      <br />
                      Play the Daily mode to start your streak!
                    </div>
                  ) : (
                    <div
                      className="rounded-xl px-3 py-3 flex items-center justify-between"
                      style={{ background: "rgba(56,189,248,0.07)" }}
                    >
                      <span
                        className="font-mono text-xs"
                        style={{ color: "rgba(255,255,255,0.6)" }}
                      >
                        Total completions
                      </span>
                      <span
                        className="font-display font-black text-lg"
                        style={{ color: "#38bdf8" }}
                      >
                        {Number(profile.dailyChallengesCompleted)}
                      </span>
                    </div>
                  )}
                </SectionCard>
              )}
            </>
          )}
        </motion.div>
      </div>

      {/* Edit name modal */}
      <AnimatePresence>
        {showEditName && (
          <EditNameModal
            currentName={profile?.displayName ?? ""}
            onClose={() => setShowEditName(false)}
            onSave={handleSaveName}
            isSaving={setDisplayName.isPending}
          />
        )}
      </AnimatePresence>
    </>
  );
}
