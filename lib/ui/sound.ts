"use client";

import { useSyncExternalStore } from "react";

export type UiSoundKind =
  | "tick"
  | "switch"
  | "pop"
  | "unpop"
  | "corridor"
  | "success";

const STORAGE_KEY = "siswamy_ui_sound";
const listeners = new Set<() => void>();
let cachedEnabled: boolean | null = null;
let audioCtx: AudioContext | null = null;
let lastExplicitSoundAt = 0;

function readEnabled(): boolean {
  if (typeof window === "undefined") return true;
  if (cachedEnabled !== null) return cachedEnabled;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    cachedEnabled = raw !== "off";
  } catch {
    cachedEnabled = true;
  }
  return cachedEnabled;
}

export function isSoundEnabled(): boolean {
  return readEnabled();
}

export function setSoundEnabled(next: boolean): void {
  cachedEnabled = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? "on" : "off");
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }
  listeners.forEach((fn) => fn());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function useSoundEnabled(): {
  enabled: boolean;
  toggleSound: () => void;
} {
  const enabled = useSyncExternalStore(subscribe, readEnabled, () => true);

  function toggleSound() {
    const next = !readEnabled();
    setSoundEnabled(next);
    if (next) {
      playUiSound("switch", { force: true });
    }
  }

  return { enabled, toggleSound };
}

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ??
    (window as Window & { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume();
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  opts: {
    startFreq: number;
    endFreq?: number;
    duration: number;
    gain: number;
    type?: OscillatorType;
    delay?: number;
  }
) {
  const now = ctx.currentTime + (opts.delay ?? 0);
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();

  osc.type = opts.type ?? "sine";
  osc.frequency.setValueAtTime(opts.startFreq, now);
  if (opts.endFreq && opts.endFreq !== opts.startFreq) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(40, opts.endFreq),
      now + opts.duration
    );
  }

  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(opts.gain, now + 0.004);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + opts.duration);

  osc.connect(amp);
  amp.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + opts.duration + 0.01);
}

export function playUiSound(
  kind: UiSoundKind = "tick",
  options?: { force?: boolean; auto?: boolean }
): void {
  if (!options?.force && !readEnabled()) return;

  const nowPerf =
    typeof performance !== "undefined" ? performance.now() : Date.now();

  // Prevent automatic click ticks from double-firing on buttons that already played a custom cue
  if (options?.auto) {
    if (nowPerf - lastExplicitSoundAt < 90) return;
  } else {
    lastExplicitSoundAt = nowPerf;
  }

  const ctx = getAudioContext();
  if (!ctx) return;

  switch (kind) {
    case "tick":
      playTone(ctx, {
        startFreq: 680,
        endFreq: 260,
        duration: 0.022,
        gain: 0.042,
        type: "triangle",
      });
      break;

    case "switch":
      playTone(ctx, {
        startFreq: 920,
        endFreq: 520,
        duration: 0.024,
        gain: 0.045,
        type: "triangle",
      });
      playTone(ctx, {
        startFreq: 1180,
        endFreq: 860,
        duration: 0.018,
        gain: 0.028,
        type: "sine",
        delay: 0.016,
      });
      break;

    case "pop":
      playTone(ctx, {
        startFreq: 440,
        endFreq: 680,
        duration: 0.065,
        gain: 0.052,
        type: "sine",
      });
      break;

    case "unpop":
      playTone(ctx, {
        startFreq: 420,
        endFreq: 260,
        duration: 0.055,
        gain: 0.038,
        type: "sine",
      });
      break;

    case "corridor":
      playTone(ctx, {
        startFreq: 523.25,
        endFreq: 523.25,
        duration: 0.11,
        gain: 0.04,
        type: "sine",
      });
      playTone(ctx, {
        startFreq: 659.25,
        endFreq: 659.25,
        duration: 0.14,
        gain: 0.036,
        type: "sine",
        delay: 0.055,
      });
      break;

    case "success":
      playTone(ctx, {
        startFreq: 523.25,
        duration: 0.08,
        gain: 0.044,
        type: "sine",
      });
      playTone(ctx, {
        startFreq: 659.25,
        duration: 0.09,
        gain: 0.044,
        type: "sine",
        delay: 0.055,
      });
      playTone(ctx, {
        startFreq: 783.99,
        duration: 0.14,
        gain: 0.048,
        type: "sine",
        delay: 0.11,
      });
      break;
  }
}
