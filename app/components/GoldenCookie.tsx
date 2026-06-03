"use client"

import React, { useState, useEffect, useCallback } from "react";
import { useGame } from "../context/GameContext";

export default function GoldenCookie() {
  const { triggerGoldenCookieClick } = useGame();
  const [position, setPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isActive, setIsActive] = useState<boolean>(false);
  const [splashMessage, setSplashMessage] = useState<string | null>(null);

  // Check for spawn every 30 seconds
  useEffect(() => {
    const checkSpawn = () => {
      if (isActive || splashMessage) return;

      // 25% chance to spawn every 45 seconds (on average once every 3 minutes)
      const spawnChance = Math.random() < 0.25;
      if (spawnChance && typeof window !== "undefined") {
        const x = Math.max(50, Math.floor(Math.random() * (window.innerWidth - 120)));
        const y = Math.max(50, Math.floor(Math.random() * (window.innerHeight - 120)));
        setPosition({ x, y });
        setIsActive(true);
      }
    };

    const interval = setInterval(checkSpawn, 45000);
    return () => clearInterval(interval);
  }, [isActive, splashMessage]);

  // Auto-dismiss after 15 seconds
  useEffect(() => {
    if (!isActive) return;

    const timer = setTimeout(() => {
      setIsActive(false);
    }, 15000);

    return () => clearTimeout(timer);
  }, [isActive]);

  const handleClick = useCallback(() => {
    triggerGoldenCookieClick();
    setIsActive(false);

    // Pick buff message to display based on random choice (matching GameContext logic)
    const isFrenzy = Math.random() < 0.5;
    const msg = isFrenzy ? "Frenzy! Production x7 for 30s!" : "Click Frenzy! Click Power x777 for 15s!";
    
    setSplashMessage(msg);

    setTimeout(() => {
      setSplashMessage(null);
    }, 3000);
  }, [triggerGoldenCookieClick]);

  if (!isActive && !splashMessage) return null;

  return (
    <>
      {/* Floating Golden Cookie */}
      {isActive && (
        <div
          onClick={handleClick}
          className="fixed z-50 cursor-pointer animate-float-golden active:scale-90 select-none"
          style={{
            left: `${position.x}px`,
            top: `${position.y}px`,
            width: "80px",
            height: "80px",
          }}
        >
          {/* Inner Golden Halo Shimmer */}
          <div className="absolute inset-0 bg-yellow-400/50 rounded-full blur-xl animate-pulse" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(253,224,71,0.6)_0%,transparent_70%)] animate-ping" />
          
          <img
            src="/cookie.png"
            alt="Golden Cookie"
            draggable="false"
            className="w-full h-full object-contain brightness-125 saturate-200 sepia contrast-125 filter drop-shadow-[0_0_15px_rgba(234,179,8,0.8)]"
          />
        </div>
      )}

      {/* Golden Cookie Click Splash Message */}
      {splashMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none bg-yellow-500/5 backdrop-blur-[1px] animate-fade-in">
          <div className="glass-panel border-yellow-500/50 px-8 py-5 rounded-2xl shadow-[0_0_50px_rgba(234,179,8,0.25)] flex flex-col items-center gap-1.5 animate-bounce max-w-sm text-center">
            <span className="text-3xl">✨ GOLDEN COOKIE ✨</span>
            <p className="text-lg font-black text-yellow-400 tracking-wide text-shadow-glow">
              {splashMessage}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
