"use client"

import React, { useEffect, useState } from "react";
import { useGame } from "../context/GameContext";

export default function AchievementToast() {
  const { unlockedAchievementToast, clearAchievementToast } = useGame();
  const [visible, setVisible] = useState<boolean>(false);
  const [currentAch, setCurrentAch] = useState<typeof unlockedAchievementToast>(null);

  useEffect(() => {
    if (unlockedAchievementToast) {
      setCurrentAch(unlockedAchievementToast);
      setVisible(true);
      
      // Auto slide out after 4 seconds
      const timer = setTimeout(() => {
        setVisible(false);
      }, 4000);

      return () => clearTimeout(timer);
    }
  }, [unlockedAchievementToast]);

  const handleAnimationEnd = () => {
    if (!visible) {
      clearAchievementToast();
      setCurrentAch(null);
    }
  };

  if (!currentAch) return null;

  return (
    <div
      onTransitionEnd={handleAnimationEnd}
      className={`fixed bottom-6 left-6 z-50 max-w-sm w-[320px] transition-all duration-500 ease-out transform ${
        visible 
          ? "translate-y-0 opacity-100 scale-100" 
          : "translate-y-12 opacity-0 scale-95 pointer-events-none"
      }`}
    >
      <div className="glass-panel border-yellow-500/40 rounded-xl p-4 shadow-[0_10px_30px_rgba(234,179,8,0.15)] flex items-start gap-3.5 relative overflow-hidden bg-zinc-950/90">
        
        {/* Background glow sheen */}
        <div className="absolute -right-4 -bottom-4 w-20 h-20 rounded-full bg-yellow-500/5 blur-xl pointer-events-none" />

        {/* Emoji Badge */}
        <div className="w-12 h-12 bg-yellow-500/10 border border-yellow-500/30 rounded-lg flex items-center justify-center text-2xl shrink-0">
          {currentAch.emoji}
        </div>

        {/* Text Details */}
        <div className="flex flex-col flex-1 pr-4">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-yellow-500">
            Achievement Unlocked!
          </span>
          <span className="text-sm font-bold text-white mt-0.5 leading-snug">
            {currentAch.name}
          </span>
          <span className="text-xs text-zinc-400 mt-1 leading-normal">
            {currentAch.description}
          </span>
        </div>

        {/* Close Button */}
        <button
          onClick={() => setVisible(false)}
          className="absolute top-2 right-2 text-zinc-500 hover:text-zinc-300 text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full hover:bg-white/5 cursor-pointer"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
