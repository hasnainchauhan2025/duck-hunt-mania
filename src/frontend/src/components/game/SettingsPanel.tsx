import { Settings, Volume2, VolumeX, X } from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { audioManager } from "../../game/audio";

interface SettingsState {
  masterVolume: number; // 0-100
  sensitivity: number; // 0.5-2.0
  isMuted: boolean;
}

const STORAGE_KEY = "dhm_settings";

const DEFAULT_SETTINGS: SettingsState = {
  masterVolume: 80,
  sensitivity: 1.0,
  isMuted: false,
};

export function loadSettings(): SettingsState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function saveSettings(s: SettingsState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    // ignore storage errors
  }
}

interface SliderRowProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  displayValue: string;
  onChange: (v: number) => void;
  dataOcid: string;
}

function SliderRow({
  label,
  value,
  min,
  max,
  step,
  displayValue,
  onChange,
  dataOcid,
}: SliderRowProps) {
  const inputId = `slider-${dataOcid}`;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between items-center">
        <label
          htmlFor={inputId}
          className="font-mono text-xs font-bold tracking-wide"
          style={{ color: "rgba(255,255,255,0.7)" }}
        >
          {label}
        </label>
        <span
          className="font-mono text-sm font-bold"
          style={{ color: "#ffd700" }}
        >
          {displayValue}
        </span>
      </div>
      <div className="relative">
        <input
          id={inputId}
          type="range"
          data-ocid={dataOcid}
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full h-2 rounded-full appearance-none cursor-pointer"
          style={{
            background: `linear-gradient(to right, #ffd700 0%, #ffd700 ${((value - min) / (max - min)) * 100}%, rgba(255,255,255,0.15) ${((value - min) / (max - min)) * 100}%, rgba(255,255,255,0.15) 100%)`,
            outline: "none",
          }}
        />
      </div>
    </div>
  );
}

interface SettingsPanelProps {
  onClose: () => void;
  isMuted: boolean;
  onMutedChange: (muted: boolean) => void;
}

export default function SettingsPanel({
  onClose,
  isMuted,
  onMutedChange,
}: SettingsPanelProps) {
  const [settings, setSettings] = useState<SettingsState>(() => ({
    ...loadSettings(),
    isMuted,
  }));

  // Sync muted from external state
  useEffect(() => {
    setSettings((prev) => ({ ...prev, isMuted }));
  }, [isMuted]);

  const update = useCallback(
    (partial: Partial<SettingsState>) => {
      setSettings((prev) => {
        const next = { ...prev, ...partial };
        saveSettings(next);
        if (partial.isMuted !== undefined) onMutedChange(partial.isMuted);
        if (partial.masterVolume !== undefined) {
          audioManager.setVolume(partial.masterVolume / 100);
        }
        return next;
      });
    },
    [onMutedChange],
  );

  // Close on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const sensitivityLabel = `${settings.sensitivity.toFixed(1)}x`;

  return (
    <div
      className="absolute inset-0 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.65)", backdropFilter: "blur(6px)" }}
    >
      <motion.dialog
        open
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 26 }}
        className="w-full max-w-sm rounded-2xl flex flex-col overflow-hidden mx-4 p-0 bg-transparent border-0"
        style={{
          background: "rgba(14,22,36,0.98)",
          border: "2px solid rgba(255,255,255,0.12)",
          boxShadow: "0 32px 80px rgba(0,0,0,0.7)",
        }}
        aria-label="Settings"
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}
        >
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5" style={{ color: "#ffd700" }} />
            <span className="font-display font-black text-xl text-white tracking-wide">
              SETTINGS
            </span>
          </div>
          <button
            type="button"
            data-ocid="btn-settings-close"
            onClick={onClose}
            className="p-2 rounded-xl transition-smooth"
            style={{
              background: "rgba(255,255,255,0.08)",
              color: "rgba(255,255,255,0.6)",
              border: "1px solid rgba(255,255,255,0.1)",
            }}
            aria-label="Close settings"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 flex flex-col gap-6">
          {/* Mute toggle */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {settings.isMuted ? (
                <VolumeX
                  className="w-4 h-4"
                  style={{ color: "rgba(255,255,255,0.5)" }}
                />
              ) : (
                <Volume2 className="w-4 h-4" style={{ color: "#ffd700" }} />
              )}
              <span
                className="font-mono text-xs font-bold tracking-wide"
                style={{ color: "rgba(255,255,255,0.7)" }}
              >
                SOUND
              </span>
            </div>
            <button
              type="button"
              data-ocid="toggle-mute-settings"
              onClick={() => update({ isMuted: !settings.isMuted })}
              className="relative w-12 h-6 rounded-full transition-smooth shrink-0"
              style={{
                background: settings.isMuted
                  ? "rgba(255,255,255,0.15)"
                  : "linear-gradient(135deg, #ffd700 0%, #ff8c00 100%)",
                boxShadow: settings.isMuted
                  ? "none"
                  : "0 2px 8px rgba(255,180,0,0.4)",
              }}
              role="switch"
              aria-checked={!settings.isMuted}
              aria-label={settings.isMuted ? "Unmute" : "Mute"}
            >
              <span
                className="absolute top-0.5 w-5 h-5 rounded-full transition-smooth"
                style={{
                  background: "#fff",
                  left: settings.isMuted ? "2px" : "calc(100% - 22px)",
                }}
              />
            </button>
          </div>

          {/* Volume slider */}
          <SliderRow
            label="MASTER VOLUME"
            value={settings.masterVolume}
            min={0}
            max={100}
            step={1}
            displayValue={`${settings.masterVolume}%`}
            onChange={(v) => update({ masterVolume: v })}
            dataOcid="slider-volume"
          />

          {/* Sensitivity slider */}
          <SliderRow
            label="AIM SENSITIVITY"
            value={settings.sensitivity}
            min={0.5}
            max={2.0}
            step={0.1}
            displayValue={sensitivityLabel}
            onChange={(v) => update({ sensitivity: v })}
            dataOcid="slider-sensitivity"
          />

          {/* Info hint */}
          <div
            className="rounded-xl p-3 font-mono text-xs text-center leading-relaxed"
            style={{
              background: "rgba(255,255,255,0.04)",
              color: "rgba(255,255,255,0.35)",
            }}
          >
            Settings are saved automatically to your browser.
          </div>
        </div>

        {/* Footer */}
        <div
          className="px-6 py-4"
          style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
        >
          <motion.button
            data-ocid="btn-settings-done"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={onClose}
            className="w-full py-3 rounded-xl font-display font-bold text-base text-black"
            style={{
              background: "linear-gradient(135deg, #ffd700 0%, #ff8c00 100%)",
              boxShadow: "0 4px 16px rgba(255,180,0,0.35)",
            }}
          >
            DONE
          </motion.button>
        </div>
      </motion.dialog>
    </div>
  );
}
