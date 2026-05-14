import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useCallback, useEffect, useRef, useState } from "react";
import { GameEngine } from "../game/engine";
import { ChallengeObjectiveTracker } from "../game/engine";
import { useGameStore } from "../game/store";
import type {
  ChallengeDefinition,
  ChallengeProgress,
  GameMode,
  GameState,
  MedalType,
  SurvivalGameState,
} from "../game/types";
import {
  useChallengeDefinitions,
  useChallengeMedals,
  useDailyChallenge,
  useDailyChallengeHistory,
  useDailyChallengeStatus,
  useLeaderboard,
  useSubmitChallengeResult,
  useSubmitDailyChallenge,
  useSubmitScore,
} from "../hooks/useQueries";
import BadgeNotification from "./game/BadgeNotification";
import ChallengeHUD from "./game/ChallengeHUD";
import ChallengeResultScreen from "./game/ChallengeResultScreen";
import ChallengeSelectScreen from "./game/ChallengeSelectScreen";
import DailyChallengeResultScreen from "./game/DailyChallengeResultScreen";
import DailyChallengeScreen from "./game/DailyChallengeScreen";
import GameOverScreen from "./game/GameOverScreen";
import HUD from "./game/HUD";
import LeaderboardScreen from "./game/LeaderboardScreen";
import ModeSelectScreen from "./game/ModeSelectScreen";
import PauseMenu from "./game/PauseMenu";
import ProfileScreen from "./game/ProfileScreen";
import SettingsPanel, { loadSettings } from "./game/SettingsPanel";
import StartScreen from "./game/StartScreen";
import SurvivalGameOverScreen from "./game/SurvivalGameOverScreen";

// Base auto-fire interval at 1.0x sensitivity: 10 rounds/sec = 100ms
const BASE_AUTO_FIRE_MS = 100;

type OverlayScreen =
  | "modeSelect"
  | "start"
  | "leaderboard"
  | "settings"
  | "profile"
  | "dailyChallenge"
  | "dailyResult"
  | "challengeSelect"
  | "challengeResult";

export default function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<GameEngine | null>(null);

  // Sensitivity: loaded from localStorage, clamped 0.5–2.0
  const sensitivityRef = useRef<number>(1.0);

  // Auto-fire refs — no re-renders needed
  const autoFireRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pointerPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const isFiringRef = useRef(false);

  // Recoil / camera shake state
  const shakeRafRef = useRef(0);

  const store = useGameStore();
  const { loginStatus, login } = useInternetIdentity();
  const { data: leaderboard } = useLeaderboard();
  const submitScore = useSubmitScore();
  const { data: dailyChallenge, isLoading: isDailyChallengeLoading } =
    useDailyChallenge();
  const { data: dailyStatus } = useDailyChallengeStatus();
  const { data: dailyHistory } = useDailyChallengeHistory();
  const submitDailyChallenge = useSubmitDailyChallenge();

  // Challenge mode hooks
  const { data: challengeDefinitions, isLoading: isChallengesLoading } =
    useChallengeDefinitions();
  const { data: challengeMedals } = useChallengeMedals();
  const submitChallengeResult = useSubmitChallengeResult();

  const [localState, setLocalState] = useState<GameState | null>(null);
  const [shakeOffset, setShakeOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });

  // Live survival state mirrored from engine callbacks
  const [liveSurvivalState, setLiveSurvivalState] =
    useState<SurvivalGameState | null>(null);

  // Challenge mode state
  const [activeChallengeDefinition, setActiveChallengeDefinition] =
    useState<ChallengeDefinition | null>(null);
  const [liveChallengeProgress, setLiveChallengeProgress] =
    useState<ChallengeProgress | null>(null);
  const [finalChallengeProgress, setFinalChallengeProgress] =
    useState<ChallengeProgress | null>(null);
  const [challengeMedal, setChallengeMedal] = useState<MedalType>("none");

  // Current overlay screen: modeSelect is the default entry point
  const [overlay, setOverlay] = useState<OverlayScreen>("modeSelect");

  const isAuthenticated = loginStatus === "success";

  // ─── Shake animation ────────────────────────────────────────────────────────
  const triggerShake = useCallback(() => {
    const SHAKE_DURATION = 120;
    const INTENSITY = 5;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = now - start;
      if (elapsed >= SHAKE_DURATION) {
        setShakeOffset({ x: 0, y: 0 });
        return;
      }
      const progress = 1 - elapsed / SHAKE_DURATION;
      const angle = Math.random() * Math.PI * 2;
      setShakeOffset({
        x: Math.cos(angle) * INTENSITY * progress,
        y: Math.sin(angle) * INTENSITY * progress,
      });
      shakeRafRef.current = requestAnimationFrame(tick);
    };
    cancelAnimationFrame(shakeRafRef.current);
    shakeRafRef.current = requestAnimationFrame(tick);
  }, []);

  // ─── Engine init ────────────────────────────────────────────────────────────
  const initEngine = useCallback(() => {
    if (!canvasRef.current) return;
    engineRef.current?.stop();
    const engine = new GameEngine(
      canvasRef.current,
      store.isMuted,
      (s: GameState) => {
        setLocalState(s);
        store.applyGameState(s);
      },
      (s: GameState) => {
        setLocalState(s);
        store.applyGameState(s);
        store.setLastFinalScore({
          score: s.score,
          duckHits: s.duckHits,
          misses: s.misses,
          peakCombo: s.peakCombo,
        });
      },
    );
    engineRef.current = engine;
  }, [store]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: engine init runs once on mount
  useEffect(() => {
    if (canvasRef.current) initEngine();
    const saved = loadSettings();
    sensitivityRef.current = Math.max(0.5, Math.min(2.0, saved.sensitivity));
    return () => {
      cancelAnimationFrame(shakeRafRef.current);
    };
  }, []);

  // Resize handler
  useEffect(() => {
    const handleResize = () => {
      engineRef.current?.resize();
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // ─── Shoot helper ───────────────────────────────────────────────────────────
  const shootAt = useCallback(
    (x: number, y: number) => {
      if (store.phase !== "playing") return;
      engineRef.current?.shoot(x, y);
      triggerShake();
    },
    [store.phase, triggerShake],
  );

  // ─── Auto-fire helpers ──────────────────────────────────────────────────────
  const startAutoFire = useCallback(() => {
    if (isFiringRef.current) return;
    isFiringRef.current = true;
    shootAt(pointerPosRef.current.x, pointerPosRef.current.y);
    const interval = BASE_AUTO_FIRE_MS / sensitivityRef.current;
    autoFireRef.current = setInterval(() => {
      shootAt(pointerPosRef.current.x, pointerPosRef.current.y);
    }, interval);
  }, [shootAt]);

  const stopAutoFire = useCallback(() => {
    isFiringRef.current = false;
    if (autoFireRef.current !== null) {
      clearInterval(autoFireRef.current);
      autoFireRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (store.phase !== "playing") stopAutoFire();
  }, [store.phase, stopAutoFire]);

  useEffect(() => {
    return () => stopAutoFire();
  }, [stopAutoFire]);

  // ─── Pointer events ─────────────────────────────────────────────────────────
  // Always call getBoundingClientRect() fresh — never cache it.
  // This ensures fullscreen and orientation changes are always reflected.
  const getCanvasPos = useCallback(
    (clientX: number, clientY: number): { x: number; y: number } => {
      if (!canvasRef.current) return { x: 0, y: 0 };
      const rect = canvasRef.current.getBoundingClientRect();
      return { x: clientX - rect.left, y: clientY - rect.top };
    },
    [],
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const pos = getCanvasPos(e.clientX, e.clientY);
      pointerPosRef.current = pos;
      engineRef.current?.updateCrosshair(pos.x, pos.y);
    },
    [getCanvasPos],
  );

  // ─── Global document mousemove — keeps crosshair alive outside canvas ────────
  // biome-ignore lint/correctness/useExhaustiveDependencies: getCanvasPos is stable
  useEffect(() => {
    const handleDocMouseMove = (e: MouseEvent) => {
      if (store.phase !== "playing") return;
      const pos = getCanvasPos(e.clientX, e.clientY);
      pointerPosRef.current = pos;
      engineRef.current?.updateCrosshair(pos.x, pos.y);
    };
    document.addEventListener("mousemove", handleDocMouseMove);
    return () => document.removeEventListener("mousemove", handleDocMouseMove);
  }, [store.phase, getCanvasPos]);

  // ─── Fullscreenchange — refresh crosshair after transition ───────────────────
  useEffect(() => {
    const handleFullscreenChange = () => {
      // Force a crosshair re-render with last known pointer position after
      // the fullscreen transition completes (getBoundingClientRect is now fresh).
      const pos = pointerPosRef.current;
      engineRef.current?.updateCrosshair(pos.x, pos.y);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
    document.addEventListener("mozfullscreenchange", handleFullscreenChange);
    document.addEventListener("MSFullscreenChange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener(
        "webkitfullscreenchange",
        handleFullscreenChange,
      );
      document.removeEventListener(
        "mozfullscreenchange",
        handleFullscreenChange,
      );
      document.removeEventListener(
        "MSFullscreenChange",
        handleFullscreenChange,
      );
    };
  }, []);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (store.phase !== "playing") return;
      e.currentTarget.setPointerCapture(e.pointerId);
      const pos = getCanvasPos(e.clientX, e.clientY);
      pointerPosRef.current = pos;
      startAutoFire();
    },
    [store.phase, getCanvasPos, startAutoFire],
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      e.currentTarget.releasePointerCapture(e.pointerId);
      stopAutoFire();
    },
    [stopAutoFire],
  );

  // When pointer leaves the canvas, stop auto-fire but do NOT reset crosshair
  // coordinates. The document-level mousemove listener keeps the crosshair
  // position fresh so it remains visible during gameplay.
  const handlePointerLeave = useCallback(() => {
    stopAutoFire();
    // intentionally do NOT reset pointerPosRef or call updateCrosshair(0,0)
  }, [stopAutoFire]);

  const handleTouchMove = useCallback(
    (e: React.TouchEvent<HTMLCanvasElement>) => {
      e.preventDefault();
      const touch = e.touches[0];
      if (!touch) return;
      const pos = getCanvasPos(touch.clientX, touch.clientY);
      pointerPosRef.current = pos;
      engineRef.current?.updateCrosshair(pos.x, pos.y);
    },
    [getCanvasPos],
  );

  const handleTouchStart = useCallback(
    (e: React.TouchEvent<HTMLCanvasElement>) => {
      if (store.phase !== "playing") return;
      e.preventDefault();
      const touch = e.touches[0];
      if (!touch) return;
      const pos = getCanvasPos(touch.clientX, touch.clientY);
      pointerPosRef.current = pos;
      startAutoFire();
    },
    [store.phase, getCanvasPos, startAutoFire],
  );

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent<HTMLCanvasElement>) => {
      e.preventDefault();
      stopAutoFire();
    },
    [stopAutoFire],
  );

  // ─── Game controls ──────────────────────────────────────────────────────────
  const handleStartGame = useCallback(
    (mode: GameMode = "classic") => {
      store.setPhase("playing");
      setLiveSurvivalState(null);
      initEngine();

      // Configure survival mode on the engine if needed
      if (mode === "survival") {
        engineRef.current?.setSurvivalMode(
          (survivalState: SurvivalGameState) => {
            setLiveSurvivalState(survivalState);
            store.setSurvivalState(survivalState);
          },
        );
      } else {
        engineRef.current?.clearSurvivalMode();
      }

      // Clear challenge tracker for non-challenge modes
      if (mode !== "challenge") {
        engineRef.current?.clearChallengeTracker();
      }

      engineRef.current?.start();
      setOverlay("start");
    },
    [store, initEngine],
  );

  const handleSelectMode = useCallback(
    (mode: GameMode) => {
      store.setGameMode(mode);
      if (mode === "daily") {
        setOverlay("dailyChallenge");
        return;
      }
      if (mode === "challenge") {
        setOverlay("challengeSelect");
        return;
      }
      handleStartGame(mode);
    },
    [store, handleStartGame],
  );

  const handlePause = useCallback(() => {
    stopAutoFire();
    engineRef.current?.pause();
  }, [stopAutoFire]);

  const handleResume = useCallback(() => {
    engineRef.current?.resume();
  }, []);

  const handleRestart = useCallback(() => {
    store.setLastFinalScore(null);
    handleStartGame(store.currentMode);
  }, [store, handleStartGame]);

  const handleMainMenu = useCallback(() => {
    stopAutoFire();
    engineRef.current?.stop();
    store.resetGame();
    setLocalState(null);
    setLiveSurvivalState(null);
    setOverlay("modeSelect");
  }, [store, stopAutoFire]);

  const handleToggleMute = useCallback(() => {
    const newMuted = !store.isMuted;
    store.setMuted(newMuted);
    engineRef.current?.setMuted(newMuted);
  }, [store]);

  const handleMutedChange = useCallback(
    (muted: boolean) => {
      store.setMuted(muted);
      engineRef.current?.setMuted(muted);
    },
    [store],
  );

  const handleSubmitScore = useCallback(async () => {
    if (!store.lastFinalScore || !isAuthenticated) return;
    await submitScore.mutateAsync(store.lastFinalScore);
  }, [store.lastFinalScore, isAuthenticated, submitScore]);

  // ─── Daily challenge handlers ────────────────────────────────────────────────
  const handleStartDailyChallenge = useCallback(() => {
    store.setLastFinalScore(null);
    handleStartGame("daily");
  }, [store, handleStartGame]);

  // ─── Challenge mode handlers ────────────────────────────────────────────────
  const handleSelectChallenge = useCallback(
    (challengeId: string) => {
      const rawDef = challengeDefinitions?.find((d) => d.id === challengeId);
      if (!rawDef) return;

      // Convert backend result to engine ChallengeDefinition
      const def: ChallengeDefinition = {
        id: rawDef.id,
        name: rawDef.name,
        description: rawDef.description,
        objectiveType:
          rawDef.objectiveType as ChallengeDefinition["objectiveType"],
        target: Number(rawDef.target),
        timeLimitSeconds: Number(rawDef.timeLimitSeconds),
        bronzeThreshold: Number(rawDef.bronzeThreshold),
        silverThreshold: Number(rawDef.silverThreshold),
        goldThreshold: Number(rawDef.goldThreshold),
      };

      setActiveChallengeDefinition(def);
      setLiveChallengeProgress(null);
      setFinalChallengeProgress(null);
      setChallengeMedal("none");
      store.setGameMode("challenge");
      store.setChallengeId(challengeId);
      store.setLastFinalScore(null);

      // Init engine and attach challenge tracker
      initEngine();
      const tracker = new ChallengeObjectiveTracker({
        definition: def,
        onProgressUpdate: (progress) => {
          setLiveChallengeProgress(progress);
          store.setChallengeProgress(progress);
        },
      });
      engineRef.current?.setChallengeTracker(tracker, def.timeLimitSeconds);
      engineRef.current?.start();
      store.setPhase("playing");
      setOverlay("start");
    },
    [challengeDefinitions, store, initEngine],
  );

  // ─── Derived state ──────────────────────────────────────────────────────────
  const phase = store.phase;
  const timeLeft = localState?.timeLeft ?? store.timeLeft;
  const score = localState?.score ?? store.score;
  const duckHits = localState?.duckHits ?? store.duckHits;
  const currentCombo = localState?.currentCombo ?? store.currentCombo;
  const hitStreak = localState?.hitStreak ?? store.hitStreak;
  const isDailyMode = store.currentMode === "daily";
  const isSurvivalMode = store.currentMode === "survival";
  const isChallengeMode = store.currentMode === "challenge";
  const finalSurvivalState = liveSurvivalState ?? store.survivalState;

  const dailyTarget = dailyChallenge ? Number(dailyChallenge.target) : 0;
  const dailyCurrentValue = isDailyMode ? duckHits : 0;
  const dailyCompletionPct =
    dailyTarget > 0
      ? Math.min(100, Math.round((dailyCurrentValue / dailyTarget) * 100))
      : 0;
  const isDailyObjectiveComplete = dailyCompletionPct >= 100;

  // Challenge objective text helper
  const challengeObjectiveText = activeChallengeDefinition
    ? (() => {
        const t = activeChallengeDefinition.target;
        switch (activeChallengeDefinition.objectiveType) {
          case "shootCount":
            return `Hit ${t} ducks`;
          case "scoreTarget":
            return `Score ${t.toLocaleString()} pts`;
          case "comboReach":
            return `Reach x${t} combo`;
          case "noDuckEscape":
            return "Let 0 ducks escape";
          case "goldenStreak":
            return `Hit ${t} golden ducks in a row`;
          default:
            return activeChallengeDefinition.description;
        }
      })()
    : "";

  // Auto-transition to daily result when game ends in daily mode
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional — react only on phase change
  useEffect(() => {
    if (phase === "gameover" && isDailyMode && dailyChallenge) {
      setOverlay("dailyResult");
      if (isAuthenticated) {
        submitDailyChallenge.mutate({
          completionPct: dailyCompletionPct,
        });
      }
    }
  }, [phase]);

  // Auto-transition to challenge result when game ends in challenge mode
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional — react only on phase change
  useEffect(() => {
    if (
      phase === "gameover" &&
      store.currentMode === "challenge" &&
      activeChallengeDefinition
    ) {
      const finalProgress =
        engineRef.current?.getChallengeProgress() ?? liveChallengeProgress;
      setFinalChallengeProgress(finalProgress);

      // Determine medal based on completion pct vs thresholds
      const pct = finalProgress?.completionPct ?? 0;
      let medal: MedalType = "none";
      if (pct >= activeChallengeDefinition.goldThreshold) medal = "gold";
      else if (pct >= activeChallengeDefinition.silverThreshold)
        medal = "silver";
      else if (pct >= activeChallengeDefinition.bronzeThreshold)
        medal = "bronze";
      setChallengeMedal(medal);

      setOverlay("challengeResult");

      if (isAuthenticated) {
        const timeUsed =
          activeChallengeDefinition.timeLimitSeconds > 0
            ? activeChallengeDefinition.timeLimitSeconds -
              (localState?.timeLeft ?? 0)
            : 0;
        submitChallengeResult.mutate({
          challengeId: activeChallengeDefinition.id,
          score: score,
          medal,
          completionPct: Math.round(pct),
          timeUsed,
        });
      }
    }
  }, [phase]);

  // Determine which overlay to show
  const showModeSelect = phase === "start" && overlay === "modeSelect";
  const showClassicStart = phase === "start" && overlay === "start";
  const showLeaderboard = overlay === "leaderboard";
  const showSettings = overlay === "settings";
  const showProfile = overlay === "profile";
  const showDailyChallengeScreen = overlay === "dailyChallenge";
  const showDailyResult = overlay === "dailyResult";
  const showChallengeSelect = overlay === "challengeSelect";
  const showChallengeResult = overlay === "challengeResult";

  // When HUD is showing, the fixed bottom bar (52px) covers the bottom of the canvas.
  // We shift the canvas area up by 52px so ducks can't hide behind the bar.
  const showsHudBar = phase === "playing" && !showSettings;

  return (
    <div
      ref={containerRef}
      className="flex flex-col w-full h-screen overflow-hidden bg-black"
      style={{ cursor: phase === "playing" ? "none" : "default" }}
    >
      {/* ── Canvas + overlay area — shrinks by 52px when bottom HUD bar is visible ── */}
      <div
        className="relative flex-1 min-h-0 overflow-hidden"
        style={showsHudBar ? { marginBottom: "52px" } : undefined}
      >
        <canvas
          ref={canvasRef}
          data-ocid="game-canvas"
          className="absolute inset-0 w-full h-full"
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerLeave}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          style={{
            touchAction: "none",
            transform: `translate(${shakeOffset.x}px, ${shakeOffset.y}px)`,
            willChange: "transform",
          }}
        />

        {/* Mode select — default entry point */}
        {showModeSelect && (
          <ModeSelectScreen
            onSelectMode={handleSelectMode}
            onShowProfile={() => setOverlay("profile")}
            onShowLeaderboard={() => setOverlay("leaderboard")}
            isMuted={store.isMuted}
            onToggleMute={handleToggleMute}
            isAuthenticated={isAuthenticated}
            onLogin={login}
            leaderboard={leaderboard ?? []}
            dailyChallenge={dailyChallenge ?? null}
            dailyStatus={dailyStatus ?? null}
            onShowDailyChallenge={() => setOverlay("dailyChallenge")}
            containerRef={containerRef}
          />
        )}

        {/* Challenge select screen */}
        {showChallengeSelect && (
          <ChallengeSelectScreen
            challenges={challengeDefinitions ?? []}
            medals={
              challengeMedals?.map((m) => ({
                challengeId: m.challengeId,
                medal: m.medal,
              })) ?? []
            }
            isLoading={isChallengesLoading}
            onSelectChallenge={handleSelectChallenge}
            onBack={() => setOverlay("modeSelect")}
          />
        )}

        {/* Daily challenge info / start screen */}
        {showDailyChallengeScreen && (
          <DailyChallengeScreen
            challenge={dailyChallenge ?? null}
            status={dailyStatus ?? null}
            isLoading={isDailyChallengeLoading}
            onPlay={handleStartDailyChallenge}
            onBack={() => setOverlay("modeSelect")}
          />
        )}

        {/* Classic start screen (direct quick-start flow) */}
        {showClassicStart && (
          <StartScreen
            onStart={() => handleStartGame("classic")}
            isMuted={store.isMuted}
            onToggleMute={handleToggleMute}
            leaderboard={leaderboard ?? []}
            isAuthenticated={isAuthenticated}
            onLogin={login}
            onShowLeaderboard={() => setOverlay("leaderboard")}
            onShowSettings={() => setOverlay("settings")}
          />
        )}

        {/* Playing HUD floating effects — Challenge mode (floating elements only, bottom bar rendered outside) */}
        {phase === "playing" &&
          isChallengeMode &&
          activeChallengeDefinition &&
          !showSettings && (
            <ChallengeHUD
              score={score}
              timeLeft={timeLeft}
              totalTime={activeChallengeDefinition.timeLimitSeconds}
              currentValue={liveChallengeProgress?.currentValue ?? 0}
              target={activeChallengeDefinition.target}
              objectiveText={challengeObjectiveText}
              currentCombo={currentCombo}
              hitStreak={hitStreak}
              isMuted={store.isMuted}
              onPause={handlePause}
              onToggleMute={handleToggleMute}
              containerRef={containerRef}
            />
          )}

        {/* Playing HUD floating effects — non-challenge (floating elements only, bottom bar rendered outside) */}
        {phase === "playing" && !isChallengeMode && !showSettings && (
          <HUD
            score={score}
            timeLeft={timeLeft}
            totalTime={60}
            duckHits={duckHits}
            currentCombo={currentCombo}
            hitStreak={hitStreak}
            isMuted={store.isMuted}
            onPause={handlePause}
            onToggleMute={handleToggleMute}
            survivalState={isSurvivalMode ? liveSurvivalState : null}
            dailyChallenge={isDailyMode ? (dailyChallenge ?? null) : null}
            dailyCurrentValue={isDailyMode ? dailyCurrentValue : 0}
            containerRef={containerRef}
          />
        )}

        {/* Pause overlay */}
        {phase === "paused" && !showSettings && (
          <PauseMenu
            score={score}
            onResume={handleResume}
            onRestart={handleRestart}
            onMainMenu={handleMainMenu}
            isMuted={store.isMuted}
            onToggleMute={handleToggleMute}
            onShowSettings={() => setOverlay("settings")}
          />
        )}

        {/* Game over — Survival */}
        {phase === "gameover" && isSurvivalMode && !showLeaderboard && (
          <SurvivalGameOverScreen
            score={score}
            waveReached={finalSurvivalState?.waveNumber ?? 1}
            duckHits={duckHits}
            misses={store.misses}
            peakCombo={store.peakCombo}
            isAuthenticated={isAuthenticated}
            onLogin={login}
            onRestart={handleRestart}
            onMainMenu={handleMainMenu}
          />
        )}

        {/* Game over overlay — classic only (not survival, not daily, not challenge) */}
        {phase === "gameover" &&
          !showLeaderboard &&
          !isDailyMode &&
          !isSurvivalMode &&
          !isChallengeMode && (
            <GameOverScreen
              score={score}
              duckHits={duckHits}
              misses={store.misses}
              peakCombo={store.peakCombo}
              leaderboard={leaderboard ?? []}
              isAuthenticated={isAuthenticated}
              isSubmitting={submitScore.isPending}
              submitResult={submitScore.data ?? null}
              onSubmitScore={handleSubmitScore}
              onLogin={login}
              onRestart={handleRestart}
              onMainMenu={handleMainMenu}
              onShowLeaderboard={() => setOverlay("leaderboard")}
            />
          )}

        {/* Daily challenge result */}
        {showDailyResult && dailyChallenge && (
          <DailyChallengeResultScreen
            challenge={dailyChallenge}
            finalScore={score}
            finalDuckHits={duckHits}
            completed={isDailyObjectiveComplete}
            completionPct={dailyCompletionPct}
            bonusReward={dailyChallenge.reward}
            history={dailyHistory ?? []}
            isSubmitting={submitDailyChallenge.isPending}
            onRestart={() => {
              store.resetGame();
              handleStartDailyChallenge();
            }}
            onMainMenu={handleMainMenu}
          />
        )}

        {/* Challenge result screen */}
        {showChallengeResult && activeChallengeDefinition && (
          <ChallengeResultScreen
            challengeName={activeChallengeDefinition.name}
            objectiveText={challengeObjectiveText}
            completionPct={finalChallengeProgress?.completionPct ?? 0}
            medal={challengeMedal}
            timeUsed={
              activeChallengeDefinition.timeLimitSeconds > 0
                ? Math.max(
                    0,
                    activeChallengeDefinition.timeLimitSeconds -
                      (localState?.timeLeft ?? 0),
                  )
                : 0
            }
            score={score}
            isSubmitting={submitChallengeResult.isPending}
            onRetry={() => {
              if (activeChallengeDefinition) {
                handleSelectChallenge(activeChallengeDefinition.id);
              }
            }}
            onBackToChallenges={() => {
              store.resetGame();
              setLocalState(null);
              setOverlay("challengeSelect");
            }}
            onMainMenu={handleMainMenu}
          />
        )}

        {/* Leaderboard overlay */}
        {showLeaderboard && (
          <LeaderboardScreen
            onBack={() => {
              setOverlay(phase === "start" ? "modeSelect" : "start");
            }}
          />
        )}

        {/* Settings overlay */}
        {showSettings && (
          <SettingsPanel
            onClose={() =>
              setOverlay(phase === "paused" ? "start" : "modeSelect")
            }
            isMuted={store.isMuted}
            onMutedChange={handleMutedChange}
          />
        )}

        {/* Profile overlay */}
        {showProfile && (
          <ProfileScreen
            onBack={() => setOverlay("modeSelect")}
            isAuthenticated={isAuthenticated}
            onLogin={login}
          />
        )}

        {/* Badge unlock notifications — shown mid-game */}
        <BadgeNotification />
      </div>
    </div>
  );
}
