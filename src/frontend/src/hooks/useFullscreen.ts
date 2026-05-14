import { useCallback, useEffect, useRef, useState } from "react";
import type React from "react";

type FullscreenElement = HTMLElement & {
  webkitRequestFullscreen?: () => Promise<void>;
  mozRequestFullScreen?: () => Promise<void>;
  msRequestFullscreen?: () => Promise<void>;
};

type FullscreenDocument = Document & {
  webkitFullscreenElement?: Element | null;
  mozFullScreenElement?: Element | null;
  msFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void>;
  mozCancelFullScreen?: () => Promise<void>;
  msExitFullscreen?: () => Promise<void>;
};

function getIsFullscreen(): boolean {
  const doc = document as FullscreenDocument;
  return !!(
    document.fullscreenElement ||
    doc.webkitFullscreenElement ||
    doc.mozFullScreenElement ||
    doc.msFullscreenElement
  );
}

function tryLockLandscape(): void {
  try {
    const orientation = screen.orientation as ScreenOrientation & {
      lock?: (o: string) => Promise<void>;
    };
    if (typeof orientation?.lock === "function") {
      orientation.lock("landscape-primary").catch(() => {
        // Not supported on desktop — silently ignore
      });
    }
  } catch {
    // Silently ignore
  }
}

function tryUnlockOrientation(): void {
  try {
    const orientation = screen.orientation as ScreenOrientation & {
      unlock?: () => void;
    };
    if (typeof orientation?.unlock === "function") {
      orientation.unlock();
    }
  } catch {
    // Silently ignore
  }
}

export function useFullscreen(targetRef?: React.RefObject<HTMLElement | null>) {
  const [isFullscreen, setIsFullscreen] = useState(getIsFullscreen);
  // Keep a stable ref to the targetRef value so the callback doesn't re-create
  const targetRefRef = useRef(targetRef);
  targetRefRef.current = targetRef;

  useEffect(() => {
    const handleChange = () => {
      const fs = getIsFullscreen();
      setIsFullscreen(fs);
      if (!fs) {
        tryUnlockOrientation();
      }
    };

    document.addEventListener("fullscreenchange", handleChange);
    document.addEventListener("webkitfullscreenchange", handleChange);
    document.addEventListener("mozfullscreenchange", handleChange);
    document.addEventListener("MSFullscreenChange", handleChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleChange);
      document.removeEventListener("webkitfullscreenchange", handleChange);
      document.removeEventListener("mozfullscreenchange", handleChange);
      document.removeEventListener("MSFullscreenChange", handleChange);
    };
  }, []);

  /**
   * CRITICAL: This function must be called directly from a synchronous click handler.
   * requestFullscreen() MUST be called synchronously within the user gesture — any
   * await before it breaks the trusted event chain in browsers.
   *
   * Pattern: call requestFullscreen() sync → handle orientation in .then()
   *
   * Uses a ref for targetRef so useCallback has no dependencies that could
   * cause stale closure issues, while still always reading the latest ref value.
   */
  const toggleFullscreen = useCallback(() => {
    if (getIsFullscreen()) {
      // Exit fullscreen — synchronous call
      const doc = document as FullscreenDocument;
      const exitFn =
        doc.exitFullscreen?.bind(doc) ??
        doc.webkitExitFullscreen?.bind(doc) ??
        doc.mozCancelFullScreen?.bind(doc) ??
        doc.msExitFullscreen?.bind(doc);

      if (exitFn) {
        const result = exitFn();
        if (result && typeof result.then === "function") {
          result
            .then(() => {
              tryUnlockOrientation();
            })
            .catch((err: unknown) => {
              console.warn("[Fullscreen] exit failed:", err);
            });
        } else {
          tryUnlockOrientation();
        }
      }
      return;
    }

    // Enter fullscreen — SYNCHRONOUS call within user gesture
    const ref = targetRefRef.current;
    const el = (ref?.current ?? document.documentElement) as FullscreenElement;

    const enterFn =
      el.requestFullscreen?.bind(el) ??
      el.webkitRequestFullscreen?.bind(el) ??
      el.mozRequestFullScreen?.bind(el) ??
      el.msRequestFullscreen?.bind(el);

    if (!enterFn) {
      // iOS Safari does not support requestFullscreen at all
      // For iOS: attempt meta viewport trick as a graceful fallback
      console.info("[Fullscreen] not supported on this browser (iOS Safari?)");
      return;
    }

    // Call synchronously — this IS the user gesture
    let promise: Promise<void> | void;
    try {
      promise = enterFn();
    } catch (err) {
      console.warn("[Fullscreen] enter threw synchronously:", err);
      return;
    }

    if (promise && typeof promise.then === "function") {
      promise
        .then(() => {
          tryLockLandscape();
        })
        .catch((err: unknown) => {
          console.warn("[Fullscreen] enter failed:", err);
        });
    } else {
      // Older browsers may return void — still try orientation
      tryLockLandscape();
    }
  }, []); // stable — reads targetRef via ref to avoid stale closures

  return { isFullscreen, toggleFullscreen };
}

export { getIsFullscreen };
