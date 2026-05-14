import {
  Home,
  Play,
  RefreshCw,
  Settings,
  Volume2,
  VolumeX,
} from "lucide-react";
import { motion } from "motion/react";

interface PauseMenuProps {
  score: number;
  onResume: () => void;
  onRestart: () => void;
  onMainMenu: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  onShowSettings?: () => void;
}

export default function PauseMenu({
  score,
  onResume,
  onRestart,
  onMainMenu,
  isMuted,
  onToggleMute,
  onShowSettings,
}: PauseMenuProps) {
  return (
    <div
      className="absolute inset-0 flex items-center justify-center"
      style={{
        background: "rgba(0,0,0,0.55)",
        backdropFilter: "blur(4px)",
        cursor: "default",
      }}
    >
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 320, damping: 26 }}
        className="rounded-2xl px-8 py-8 flex flex-col items-center gap-5 w-72"
        style={{
          background: "rgba(16,24,40,0.96)",
          border: "2px solid rgba(255,255,255,0.12)",
          boxShadow: "0 24px 60px rgba(0,0,0,0.6)",
        }}
      >
        <h2 className="font-display font-black text-3xl text-white tracking-wide">
          PAUSED
        </h2>
        <div
          className="font-mono text-sm text-center"
          style={{ color: "rgba(255,255,255,0.55)" }}
        >
          Score so far:{" "}
          <span className="text-white font-bold">{score.toLocaleString()}</span>
        </div>

        <div className="flex flex-col gap-3 w-full">
          <motion.button
            data-ocid="btn-resume"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={onResume}
            className="w-full py-3.5 rounded-xl font-display font-bold text-lg text-black flex items-center justify-center gap-2"
            style={{
              background: "linear-gradient(135deg, #22c55e 0%, #16a34a 100%)",
              boxShadow: "0 4px 16px rgba(34,197,94,0.4)",
            }}
          >
            <Play className="w-5 h-5" />
            RESUME
          </motion.button>

          <motion.button
            data-ocid="btn-restart-pause"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={onRestart}
            className="w-full py-3 rounded-xl font-display font-bold text-base text-white flex items-center justify-center gap-2"
            style={{
              background: "rgba(255,255,255,0.1)",
              border: "1px solid rgba(255,255,255,0.2)",
            }}
          >
            <RefreshCw className="w-4 h-4" />
            RESTART
          </motion.button>

          <motion.button
            data-ocid="btn-main-menu-pause"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={onMainMenu}
            className="w-full py-3 rounded-xl font-display font-bold text-base flex items-center justify-center gap-2"
            style={{
              background: "rgba(255,255,255,0.07)",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "rgba(255,255,255,0.6)",
            }}
          >
            <Home className="w-4 h-4" />
            MAIN MENU
          </motion.button>
        </div>

        {/* Bottom row: mute + settings */}
        <div className="flex gap-2 w-full">
          <button
            type="button"
            data-ocid="btn-mute-pause"
            onClick={onToggleMute}
            className="flex-1 flex items-center justify-center gap-2 text-sm py-2 px-3 rounded-lg"
            style={{
              color: "rgba(255,255,255,0.5)",
              background: "rgba(255,255,255,0.06)",
            }}
            aria-label={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
            <span className="font-mono text-xs">
              {isMuted ? "UNMUTE" : "MUTE"}
            </span>
          </button>

          {onShowSettings && (
            <button
              type="button"
              data-ocid="btn-settings-pause"
              onClick={onShowSettings}
              className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-sm"
              style={{
                color: "rgba(255,255,255,0.5)",
                background: "rgba(255,255,255,0.06)",
              }}
              aria-label="Settings"
            >
              <Settings className="w-4 h-4" />
              <span className="font-mono text-xs">SETTINGS</span>
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
