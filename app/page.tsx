"use client"

import React, { useState } from "react";
import { GameProvider, useGame } from "./context/GameContext";
import CookieZone from "./components/CookieZone";
import StatsPanel from "./components/StatsPanel";
import ShopPanel from "./components/ShopPanel";
import GoldenCookie from "./components/GoldenCookie";
import AchievementToast from "./components/AchievementToast";

function GameContainer() {
  const { offlineEarnings, clearOfflineEarnings } = useGame();
  const [mobileTab, setMobileTab] = useState<"cookie" | "stats" | "shop">("cookie");

  const formatNum = (val: number) => {
    return Math.floor(val).toLocaleString();
  };

  const formatDuration = (sec: number) => {
    const hours = Math.floor(sec / 3600);
    const minutes = Math.floor((sec % 3600) / 60);
    const seconds = Math.floor(sec % 60);

    const parts = [];
    if (hours > 0) parts.push(`${hours}h`);
    if (minutes > 0 || hours > 0) parts.push(`${minutes}m`);
    parts.push(`${seconds}s`);
    return parts.join(" ");
  };

  return (
    <div className="relative flex flex-col w-screen h-screen overflow-hidden bg-[#050508] text-white">
      {/* Background radial overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(30,30,50,0.4)_0%,transparent_80%)] pointer-events-none" />

      {/* --- DESKTOP LAYOUT --- */}
      <div className="hidden md:flex flex-row h-full w-full overflow-hidden">
        {/* Left Column - Cookie Zone (35%) */}
        <div className="w-[35%] h-full shrink-0">
          <CookieZone />
        </div>

        {/* Middle Column - Stats & Badges (32%) */}
        <div className="w-[32%] h-full border-r border-white/5 shrink-0">
          <StatsPanel />
        </div>

        {/* Right Column - Shop & Upgrades (33%) */}
        <div className="w-[33%] h-full shrink-0">
          <ShopPanel />
        </div>
      </div>

      {/* --- MOBILE LAYOUT --- */}
      <div className="flex flex-col h-full w-full md:hidden">
        {/* Header */}
        <header className="py-4 border-b border-white/5 bg-zinc-950/60 backdrop-blur-md flex flex-col items-center shrink-0 z-10">
          <h1 className="text-xl font-bold tracking-wider text-zinc-400">Cookie Clicker</h1>
        </header>

        {/* Main Panel Content */}
        <div className="flex-1 overflow-hidden relative">
          <div className={`w-full h-full ${mobileTab === "cookie" ? "block" : "hidden"}`}>
            <CookieZone />
          </div>
          <div className={`w-full h-full ${mobileTab === "stats" ? "block" : "hidden"}`}>
            <StatsPanel />
          </div>
          <div className={`w-full h-full ${mobileTab === "shop" ? "block" : "hidden"}`}>
            <ShopPanel />
          </div>
        </div>

        {/* Bottom Tab Bar */}
        <nav className="h-16 border-t border-white/5 bg-zinc-950/80 backdrop-blur-md flex items-center justify-around shrink-0 z-10">
          <button
            onClick={() => setMobileTab("cookie")}
            className={`flex flex-col items-center gap-1 cursor-pointer transition-colors ${mobileTab === "cookie" ? "text-yellow-500" : "text-zinc-500 hover:text-zinc-300"
              }`}
          >
            <span className="text-lg">🍪</span>
            <span className="text-[10px] font-bold uppercase tracking-wider">Cookie</span>
          </button>

          <button
            onClick={() => setMobileTab("stats")}
            className={`flex flex-col items-center gap-1 cursor-pointer transition-colors ${mobileTab === "stats" ? "text-yellow-500" : "text-zinc-500 hover:text-zinc-300"
              }`}
          >
            <span className="text-lg">📊</span>
            <span className="text-[10px] font-bold uppercase tracking-wider">Stats</span>
          </button>

          <button
            onClick={() => setMobileTab("shop")}
            className={`flex flex-col items-center gap-1 cursor-pointer transition-colors ${mobileTab === "shop" ? "text-yellow-500" : "text-zinc-500 hover:text-zinc-300"
              }`}
          >
            <span className="text-lg">🛒</span>
            <span className="text-[10px] font-bold uppercase tracking-wider">Shop</span>
          </button>
        </nav>
      </div>

      {/* --- FLOATING & OVERLAY COMPONENTS --- */}
      <GoldenCookie />
      <AchievementToast />

      {/* --- OFFLINE EARNINGS MODAL --- */}
      {offlineEarnings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
          <div className="glass-panel border-yellow-500/30 w-full max-w-md rounded-2xl p-6 shadow-[0_0_50px_rgba(234,179,8,0.2)] flex flex-col items-center gap-5 text-center">

            {/* Bakery welcome emoji badge */}
            <div className="w-16 h-16 rounded-full bg-yellow-500/10 border border-yellow-500/25 flex items-center justify-center text-3xl animate-bounce">
              🥐
            </div>

            <div className="flex flex-col gap-1.5">
              <h2 className="text-xl font-extrabold text-white tracking-wide text-shadow-glow">Welcome Back, Baker!</h2>
              <p className="text-xs text-zinc-400">Your bakery was baking away in the background.</p>
            </div>

            <div className="w-full bg-black/40 rounded-xl p-4 flex flex-col gap-2.5 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-zinc-500">Offline Time:</span>
                <span className="font-semibold text-zinc-300">{formatDuration(offlineEarnings.seconds)}</span>
              </div>
              <div className="flex justify-between items-center border-t border-white/5 pt-2">
                <span className="text-zinc-500">Cookies Baked:</span>
                <span className="font-extrabold text-yellow-500">🍪 +{formatNum(offlineEarnings.amount)}</span>
              </div>
            </div>

            <button
              onClick={clearOfflineEarnings}
              className="w-full py-3 rounded-xl bg-yellow-500 hover:bg-yellow-400 text-zinc-950 font-black text-xs uppercase tracking-widest cursor-pointer shadow-lg shadow-yellow-500/20 active:scale-98 transition-all"
            >
              Claim Earnings & Continue!
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Home() {
  return (
    <GameProvider>
      <GameContainer />
    </GameProvider>
  );
}
