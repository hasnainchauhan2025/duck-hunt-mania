import {
  CheckCircle2,
  ChevronRight,
  Clock,
  Medal,
  Target,
  Trophy,
} from "lucide-react";
import { motion } from "motion/react";
import type {
  ChallengeDefinitionResult,
  ChallengeMedalResult,
} from "../../types/extendedBackend";

interface ChallengeSelectScreenProps {
  challenges: ChallengeDefinitionResult[];
  medals: ChallengeMedalResult[];
  isLoading: boolean;
  onSelectChallenge: (challengeId: string) => void;
  onBack: () => void;
}

const MEDAL_COLORS: Record<
  string,
  { bg: string; text: string; label: string; glow: string }
> = {
  gold: {
    bg: "rgba(255,215,0,0.18)",
    text: "#ffd700",
    label: "GOLD",
    glow: "0 0 14px rgba(255,215,0,0.4)",
  },
  silver: {
    bg: "rgba(192,192,192,0.18)",
    text: "#c0c0c0",
    label: "SILVER",
    glow: "0 0 14px rgba(192,192,192,0.3)",
  },
  bronze: {
    bg: "rgba(205,127,50,0.18)",
    text: "#cd7f32",
    label: "BRONZE",
    glow: "0 0 12px rgba(205,127,50,0.3)",
  },
  none: {
    bg: "transparent",
    text: "rgba(255,255,255,0.3)",
    label: "",
    glow: "none",
  },
};

const CHALLENGE_COLORS = [
  {
    accent: "#a78bfa",
    gradient: "linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)",
  },
  {
    accent: "#fb923c",
    gradient: "linear-gradient(135deg, #ea580c 0%, #c2410c 100%)",
  },
  {
    accent: "#34d399",
    gradient: "linear-gradient(135deg, #059669 0%, #047857 100%)",
  },
  {
    accent: "#38bdf8",
    gradient: "linear-gradient(135deg, #0284c7 0%, #0369a1 100%)",
  },
  {
    accent: "#f472b6",
    gradient: "linear-gradient(135deg, #db2777 0%, #9d174d 100%)",
  },
];

function MedalBadge({ medal }: { medal: string }) {
  const m = MEDAL_COLORS[medal] ?? MEDAL_COLORS.none;
  if (medal === "none" || !m.label) return null;
  return (
    <div
      className="flex items-center gap-1 px-2.5 py-1 rounded-full"
      style={{ background: m.bg, color: m.text, boxShadow: m.glow }}
    >
      <Trophy className="w-3 h-3" />
      <span className="font-mono text-xs font-bold">{m.label}</span>
    </div>
  );
}

function objectiveIcon(type: string) {
  if (type === "shootCount" || type === "noDuckEscape")
    return <Target className="w-3.5 h-3.5" />;
  if (type === "scoreTarget") return <Trophy className="w-3.5 h-3.5" />;
  if (type === "comboReach") return <Medal className="w-3.5 h-3.5" />;
  return <Target className="w-3.5 h-3.5" />;
}

function objectiveSummary(def: ChallengeDefinitionResult): string {
  const t = Number(def.target);
  const time = Number(def.timeLimitSeconds);
  const timeStr = time > 0 ? ` in ${time}s` : "";
  switch (def.objectiveType) {
    case "shootCount":
      return `Hit ${t} ducks${timeStr}`;
    case "scoreTarget":
      return `Score ${t.toLocaleString()} pts${timeStr}`;
    case "comboReach":
      return `Reach x${t} combo${timeStr}`;
    case "noDuckEscape":
      return `Let 0 ducks escape${timeStr}`;
    case "goldenStreak":
      return `Hit ${t} golden ducks in a row${timeStr}`;
    default:
      return def.description;
  }
}

export default function ChallengeSelectScreen({
  challenges,
  medals,
  isLoading,
  onSelectChallenge,
  onBack,
}: ChallengeSelectScreenProps) {
  const medalMap = new Map(medals.map((m) => [m.challengeId, m.medal]));

  return (
    <div
      className="absolute inset-0 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(6px)" }}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 16 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 280, damping: 26 }}
        className="w-full max-w-lg rounded-2xl overflow-hidden"
        style={{
          background: "rgba(12,18,36,0.98)",
          border: "1.5px solid rgba(167,139,250,0.3)",
          boxShadow:
            "0 24px 60px rgba(0,0,0,0.75), 0 0 40px rgba(124,58,237,0.12)",
          maxHeight: "90vh",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Header */}
        <div
          className="px-6 pt-6 pb-4 flex items-center justify-between shrink-0"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}
        >
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Medal className="w-5 h-5" style={{ color: "#a78bfa" }} />
              <h2
                className="font-display font-black text-xl"
                style={{ color: "#a78bfa" }}
              >
                CHALLENGE MODE
              </h2>
            </div>
            <p
              className="font-mono text-xs"
              style={{ color: "rgba(255,255,255,0.45)" }}
            >
              Fixed objectives — earn bronze, silver, and gold medals
            </p>
          </div>
          <motion.button
            data-ocid="btn-challenge-back"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            onClick={onBack}
            className="font-mono text-xs px-3 py-1.5 rounded-lg"
            style={{
              background: "rgba(255,255,255,0.07)",
              border: "1px solid rgba(255,255,255,0.12)",
              color: "rgba(255,255,255,0.6)",
            }}
          >
            ← Back
          </motion.button>
        </div>

        {/* Challenge list */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          {isLoading
            ? Array.from({ length: 5 }).map((_, i) => (
                <div
                  // biome-ignore lint/suspicious/noArrayIndexKey: skeleton
                  key={i}
                  className="rounded-xl h-20 animate-pulse"
                  style={{ background: "rgba(255,255,255,0.05)" }}
                />
              ))
            : challenges.map((def, i) => {
                const medal = medalMap.get(def.id) ?? "none";
                const color = CHALLENGE_COLORS[i % CHALLENGE_COLORS.length];
                const hasCompleted = medal !== "none";
                const timeLimit = Number(def.timeLimitSeconds);

                return (
                  <motion.button
                    key={def.id}
                    data-ocid={`btn-challenge-${def.id}`}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      delay: i * 0.07,
                      type: "spring",
                      stiffness: 280,
                      damping: 24,
                    }}
                    whileHover={{ scale: 1.015, x: 3 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onSelectChallenge(def.id)}
                    className="w-full text-left rounded-xl p-4 flex items-center gap-3 relative overflow-hidden"
                    style={{
                      background: hasCompleted
                        ? `${color.accent}12`
                        : "rgba(255,255,255,0.04)",
                      border: `1.5px solid ${hasCompleted ? `${color.accent}35` : "rgba(255,255,255,0.09)"}`,
                      transition:
                        "border-color 0.2s ease, background 0.2s ease",
                    }}
                  >
                    {/* Accent bar left */}
                    <div
                      className="absolute left-0 top-0 bottom-0 w-0.5 rounded-l-xl"
                      style={{ background: color.gradient }}
                    />

                    {/* Number badge */}
                    <div
                      className="shrink-0 w-10 h-10 rounded-xl flex items-center justify-center font-display font-black text-base"
                      style={{
                        background: `${color.accent}20`,
                        color: color.accent,
                      }}
                    >
                      {i + 1}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className="font-display font-bold text-sm leading-tight"
                          style={{
                            color: hasCompleted ? color.accent : "#fff",
                          }}
                        >
                          {def.name}
                        </span>
                        {hasCompleted && <MedalBadge medal={medal} />}
                      </div>
                      <div
                        className="font-mono text-xs mt-1 flex items-center gap-1.5"
                        style={{ color: "rgba(255,255,255,0.5)" }}
                      >
                        {objectiveIcon(def.objectiveType)}
                        {objectiveSummary(def)}
                      </div>
                      {timeLimit > 0 && (
                        <div
                          className="font-mono text-xs mt-0.5 flex items-center gap-1"
                          style={{ color: "rgba(255,255,255,0.35)" }}
                        >
                          <Clock className="w-3 h-3" />
                          {timeLimit}s time limit
                        </div>
                      )}
                    </div>

                    {/* Medal thresholds summary */}
                    <div className="shrink-0 flex flex-col items-end gap-1">
                      <div className="flex gap-1">
                        {(["bronze", "silver", "gold"] as const).map((tier) => {
                          const threshold =
                            tier === "bronze"
                              ? Number(def.bronzeThreshold)
                              : tier === "silver"
                                ? Number(def.silverThreshold)
                                : Number(def.goldThreshold);
                          const earned =
                            medal === tier ||
                            (tier === "bronze" &&
                              (medal === "silver" || medal === "gold")) ||
                            (tier === "silver" && medal === "gold");
                          return (
                            <div
                              key={tier}
                              className="w-5 h-5 rounded-full flex items-center justify-center"
                              style={{
                                background: earned
                                  ? MEDAL_COLORS[tier].bg
                                  : "rgba(255,255,255,0.06)",
                                border: `1px solid ${earned ? `${MEDAL_COLORS[tier].text}50` : "transparent"}`,
                              }}
                              title={`${tier}: ${threshold}%`}
                            >
                              {earned && (
                                <CheckCircle2
                                  className="w-3 h-3"
                                  style={{ color: MEDAL_COLORS[tier].text }}
                                />
                              )}
                            </div>
                          );
                        })}
                      </div>
                      <ChevronRight
                        className="w-4 h-4"
                        style={{ color: "rgba(255,255,255,0.25)" }}
                      />
                    </div>
                  </motion.button>
                );
              })}
        </div>

        {/* Footer hint */}
        <div
          className="px-6 py-3 shrink-0 text-center"
          style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
        >
          <span
            className="font-mono text-xs"
            style={{ color: "rgba(255,255,255,0.3)" }}
          >
            Bronze ≥ threshold · Silver ≥ threshold · Gold ≥ threshold
          </span>
        </div>
      </motion.div>
    </div>
  );
}
