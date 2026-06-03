"use client"

import React from "react";
import { useGame, ACHIEVEMENTS } from "../context/GameContext";

export default function StatsPanel() {
  const {
    totalCookiesEarned,
    clickCount,
    goldenCookieClicks,
    buildings,
    achievements,
    prestigeLevel,
    timePlayed,
    cps,
    soundOn,
    toggleSound,
    prestige,
    resetGame,
  } = useGame();

  // Format numbers nicely
  const formatNum = (val: number) => {
    return Math.floor(val).toLocaleString();
  };

  // Format float numbers
  const formatFloat = (val: number) => {
    return val >= 10 ? Math.floor(val).toLocaleString() : val.toFixed(1);
  };

  // Format duration into readables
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

  // Calculate prestige points that can be earned right now
  const claimablePrestige = Math.max(0, Math.floor(Math.pow(totalCookiesEarned / 1000000, 0.5)) - prestigeLevel);
  const nextPrestigeCost = Math.pow(prestigeLevel + claimablePrestige + 1, 2) * 1000000;
  const cookiesToNextPrestige = Math.max(0, nextPrestigeCost - totalCookiesEarned);

  // Categorize achievements
  const categorizedAchievements = {
    cookies: ACHIEVEMENTS.filter((a) => a.category === "cookies"),
    clicks: ACHIEVEMENTS.filter((a) => a.category === "clicks"),
    buildings: ACHIEVEMENTS.filter((a) => a.category === "buildings"),
    golden: ACHIEVEMENTS.filter((a) => a.category === "golden"),
    prestige: ACHIEVEMENTS.filter((a) => a.category === "prestige"),
  };

  return (
    <div className="w-full h-full flex flex-col p-6 overflow-y-auto bg-zinc-950/40 select-none">
      {/* Title */}
      <h2 className="text-xl font-bold text-white mb-6 border-b border-white/5 pb-3 tracking-wide">
        Stats & Achievements
      </h2>

      {/* Grid panels */}
      <div className="flex flex-col gap-6">
        
        {/* Statistics Card */}
        <div className="glass-panel-light rounded-xl p-4 flex flex-col gap-3">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-500">Statistics</h3>
          
          <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-sm">
            <div>
              <p className="text-[11px] text-zinc-500 uppercase">Total Cookies Earned</p>
              <p className="font-semibold text-zinc-200">{formatNum(totalCookiesEarned)}</p>
            </div>
            <div>
              <p className="text-[11px] text-zinc-500 uppercase">Time Played</p>
              <p className="font-semibold text-zinc-200">{formatDuration(timePlayed)}</p>
            </div>
            <div>
              <p className="text-[11px] text-zinc-500 uppercase">Cookie Clicks</p>
              <p className="font-semibold text-zinc-200">{formatNum(clickCount)}</p>
            </div>
            <div>
              <p className="text-[11px] text-zinc-500 uppercase">Golden Cookie Clicks</p>
              <p className="font-semibold text-zinc-200">{formatNum(goldenCookieClicks)}</p>
            </div>
            <div>
              <p className="text-[11px] text-zinc-500 uppercase">Prestige Level</p>
              <p className="font-semibold text-indigo-400">Lvl {prestigeLevel} <span className="text-[10px] text-indigo-300">({prestigeLevel * 2}% boost)</span></p>
            </div>
            <div>
              <p className="text-[11px] text-zinc-500 uppercase">Total Buildings</p>
              <p className="font-semibold text-zinc-200">
                {Object.values(buildings).reduce((a, b) => a + b, 0)}
              </p>
            </div>
          </div>
        </div>

        {/* Prestige System Card */}
        <div className="glass-panel-light rounded-xl p-4 flex flex-col gap-3 border border-indigo-500/10">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-indigo-400">Prestige System</h3>
            {prestigeLevel > 0 && (
              <span className="text-[10px] bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-full font-bold">
                Legacy Active
              </span>
            )}
          </div>

          <p className="text-xs text-zinc-400 leading-relaxed">
            Prestige resets your cookies, buildings, and upgrades, but unlocks **Heavenly Chips** which grant a permanent <span className="text-indigo-300 font-bold">+2% CPS boost</span> each.
          </p>

          <div className="bg-black/30 rounded-lg p-3 mt-1 flex flex-col gap-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-zinc-500">Unclaimed Legacy:</span>
              <span className="font-bold text-indigo-300">+{claimablePrestige} levels</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-zinc-500">Next prestige level at:</span>
              <span className="font-semibold text-zinc-400">{formatNum(nextPrestigeCost)} cookies</span>
            </div>
            {cookiesToNextPrestige > 0 && (
              <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden mt-1">
                <div 
                  className="bg-indigo-500 h-full transition-all duration-300"
                  style={{ width: `${Math.min(100, (totalCookiesEarned / nextPrestigeCost) * 100)}%` }}
                />
              </div>
            )}
          </div>

          <button
            onClick={prestige}
            disabled={claimablePrestige === 0}
            className={`w-full py-2.5 rounded-lg text-xs font-bold transition-all duration-200 cursor-pointer ${
              claimablePrestige > 0
                ? "bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 border border-indigo-400/30 animate-pulse-glow"
                : "bg-zinc-900 border border-zinc-800 text-zinc-500 cursor-not-allowed"
            }`}
          >
            {claimablePrestige > 0 ? `Ascend (Claim +${claimablePrestige} levels)` : "Need 1.0M+ all-time cookies to Ascend"}
          </button>
        </div>

        {/* Achievements Card */}
        <div className="glass-panel-light rounded-xl p-4 flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-500">Achievements</h3>
            <span className="text-xs font-bold text-yellow-500 bg-yellow-500/10 px-2.5 py-0.5 rounded-full">
              {achievements.length} / {ACHIEVEMENTS.length}
            </span>
          </div>

          <div className="flex flex-col gap-4">
            {Object.entries(categorizedAchievements).map(([cat, list]) => {
              if (list.length === 0) return null;
              return (
                <div key={cat} className="flex flex-col gap-1.5">
                  <h4 className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">
                    {cat}
                  </h4>
                  <div className="grid grid-cols-6 gap-2">
                    {list.map((ach) => {
                      const isUnlocked = achievements.includes(ach.id);
                      return (
                        <div
                          key={ach.id}
                          className="relative group aspect-square rounded-lg flex items-center justify-center text-xl transition-all duration-200"
                          style={{
                            backgroundColor: isUnlocked ? "rgba(234,179,8,0.1)" : "rgba(255,255,255,0.02)",
                            border: isUnlocked ? "1px solid rgba(234,179,8,0.3)" : "1px solid rgba(255,255,255,0.03)",
                            boxShadow: isUnlocked ? "0 0 10px rgba(234,179,8,0.1)" : "none",
                            filter: isUnlocked ? "grayscale(0)" : "grayscale(1) opacity(0.3)",
                          }}
                        >
                          <span>{ach.emoji}</span>

                          {/* Tooltip */}
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 z-50 shadow-xl">
                            <p className="text-xs font-bold text-white flex items-center gap-1.5">
                              <span>{ach.emoji}</span>
                              <span>{ach.name}</span>
                            </p>
                            <p className="text-[10px] text-zinc-400 mt-1 leading-normal">
                              {ach.description}
                            </p>
                            <div className="text-[9px] mt-1.5 font-bold uppercase tracking-wider">
                              {isUnlocked ? (
                                <span className="text-yellow-500">Unlocked!</span>
                              ) : (
                                <span className="text-zinc-600">Locked</span>
                              )}
                            </div>
                            {/* Little triangle */}
                            <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-zinc-950" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Settings Card */}
        <div className="glass-panel-light rounded-xl p-4 flex flex-col gap-4 border border-zinc-800/40">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-500">Controls</h3>
          
          <div className="flex gap-2">
            <button
              onClick={toggleSound}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all border ${
                soundOn
                  ? "bg-yellow-500/10 border-yellow-500/30 text-yellow-500 hover:bg-yellow-500/20"
                  : "bg-zinc-900 border-zinc-800 text-zinc-500 hover:bg-zinc-800"
              }`}
            >
              <span>{soundOn ? "🔊" : "🔇"}</span>
              <span>{soundOn ? "Sound Enabled" : "Sound Muted"}</span>
            </button>

            <button
              onClick={resetGame}
              className="flex-1 py-2 px-3 rounded-lg text-xs font-semibold bg-red-950/20 border border-red-500/20 text-red-400 hover:bg-red-950/40 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <span>⚠️</span>
              <span>Reset Game</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
