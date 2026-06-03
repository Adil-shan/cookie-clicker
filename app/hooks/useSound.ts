"use client"

import { useState, useCallback, useEffect } from "react";

export function useSound() {
  const [soundOn, setSoundOn] = useState<boolean>(true);

  // Sync with localStorage if available
  useEffect(() => {
    const saved = localStorage.getItem("cookie_clicker_sound");
    if (saved !== null) {
      setSoundOn(saved === "true");
    }
  }, []);

  const toggleSound = useCallback(() => {
    setSoundOn((prev) => {
      const next = !prev;
      localStorage.setItem("cookie_clicker_sound", String(next));
      return next;
    });
  }, []);

  const playSound = useCallback((type: "click" | "buy" | "achievement" | "golden") => {
    if (!soundOn || typeof window === "undefined") return;

    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;

      const ctx = new AudioContextClass();
      
      // Click sound: cute bubble pop
      if (type === "click") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.type = "sine";
        osc.frequency.setValueAtTime(150, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(500, ctx.currentTime + 0.08);

        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);

        osc.start();
        osc.stop(ctx.currentTime + 0.08);
      } 
      // Buy sound: sparkling chime
      else if (type === "buy") {
        const now = ctx.currentTime;
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
        notes.forEach((freq, index) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);

          osc.type = "triangle";
          osc.frequency.setValueAtTime(freq, now + index * 0.06);

          gain.gain.setValueAtTime(0, now);
          gain.gain.linearRampToValueAtTime(0.08, now + index * 0.06 + 0.01);
          gain.gain.exponentialRampToValueAtTime(0.001, now + index * 0.06 + 0.2);

          osc.start(now + index * 0.06);
          osc.stop(now + index * 0.06 + 0.25);
        });
      } 
      // Achievement sound: triumphant major chord arpeggio/chime
      else if (type === "achievement") {
        const now = ctx.currentTime;
        const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50]; // C4 to C6 arpeggio
        notes.forEach((freq, index) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);

          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, now + index * 0.08);

          gain.gain.setValueAtTime(0, now);
          gain.gain.linearRampToValueAtTime(0.06, now + index * 0.08 + 0.01);
          gain.gain.exponentialRampToValueAtTime(0.001, now + index * 0.08 + 0.35);

          osc.start(now + index * 0.08);
          osc.stop(now + index * 0.08 + 0.4);
        });
      } 
      // Golden cookie sound: high pitch magical shimmer
      else if (type === "golden") {
        const now = ctx.currentTime;
        const duration = 0.6;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.type = "sine";
        osc.frequency.setValueAtTime(660, now);
        osc.frequency.exponentialRampToValueAtTime(1320, now + duration);

        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        osc.start();
        osc.stop(now + duration);
      }
    } catch (e) {
      console.warn("Failed to play sound:", e);
    }
  }, [soundOn]);

  return { soundOn, toggleSound, playSound };
}
