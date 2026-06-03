"use client"

import React, { useState } from "react";
import { useGame, BUILDINGS, UPGRADES, Building, Upgrade } from "../context/GameContext";

export default function ShopPanel() {
  const {
    cookies,
    totalCookiesEarned,
    buildings,
    upgrades,
    buyBuilding,
    buyUpgrade,
  } = useGame();

  const [activeTab, setActiveTab] = useState<"buildings" | "upgrades">("buildings");

  // Format numbers nicely
  const formatNum = (val: number) => {
    if (val < 1000000) {
      return Math.floor(val).toLocaleString();
    }
    const abbreviations = [
      { value: 1e6, symbol: "M" },
      { value: 1e9, symbol: "B" },
      { value: 1e12, symbol: "T" },
    ];
    for (let i = abbreviations.length - 1; i >= 0; i--) {
      if (val >= abbreviations[i].value) {
        return (val / abbreviations[i].value).toFixed(2) + abbreviations[i].symbol;
      }
    }
    return Math.floor(val).toLocaleString();
  };

  // Format float numbers
  const formatFloat = (val: number) => {
    return val >= 10 ? Math.floor(val).toLocaleString() : val.toFixed(1);
  };

  // Get current cost of a building
  const getCost = (building: Building) => {
    const count = buildings[building.id] || 0;
    return Math.floor(building.baseCost * Math.pow(1.15, count));
  };

  // Calculate building CPS including upgrades
  const getBuildingCps = (building: Building) => {
    let itemCps = building.baseCps;
    upgrades.forEach((upId) => {
      const upgrade = UPGRADES.find((u) => u.id === upId);
      if (upgrade && upgrade.type === "building" && upgrade.targetId === building.id) {
        itemCps *= upgrade.multiplier;
      }
    });
    return itemCps;
  };

  // Determine which upgrades should be visible in the shop
  // We only show upgrades that aren't bought AND whose cost is within player's progression range
  const visibleUpgrades = UPGRADES.filter((up) => {
    const isBought = upgrades.includes(up.id);
    if (isBought) return false;
    
    // Show if they have earned enough all-time (or near enough) to know it exists
    const revealThreshold = Math.max(200, totalCookiesEarned * 2);
    return up.cost <= revealThreshold;
  });

  return (
    <div className="w-full h-full flex flex-col bg-zinc-950/40 select-none">
      {/* Tab Navigation */}
      <div className="flex border-b border-white/5 p-4 pb-0 gap-2 shrink-0">
        <button
          onClick={() => setActiveTab("buildings")}
          className={`flex-1 pb-3 text-sm font-bold tracking-wide transition-all border-b-2 cursor-pointer ${
            activeTab === "buildings"
              ? "text-yellow-500 border-yellow-500"
              : "text-zinc-500 border-transparent hover:text-zinc-300"
          }`}
        >
          Store ({BUILDINGS.length})
        </button>
        <button
          onClick={() => setActiveTab("upgrades")}
          className={`flex-1 pb-3 text-sm font-bold tracking-wide transition-all border-b-2 cursor-pointer relative ${
            activeTab === "upgrades"
              ? "text-yellow-500 border-yellow-500"
              : "text-zinc-500 border-transparent hover:text-zinc-300"
          }`}
        >
          Upgrades
          {visibleUpgrades.length > 0 && (
            <span className="absolute top-0 right-2 w-2 h-2 rounded-full bg-yellow-500 animate-pulse" />
          )}
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        
        {/* TAB 1: BUILDINGS */}
        {activeTab === "buildings" && (
          <div className="flex flex-col gap-2.5">
            {/* Inline Upgrades Grid (Quick buy) */}
            {visibleUpgrades.length > 0 && (
              <div className="glass-panel-light rounded-xl p-3 flex flex-col gap-2 border border-yellow-500/5 mb-2">
                <h4 className="text-[10px] font-extrabold uppercase tracking-wider text-yellow-600/80">Available Upgrades</h4>
                <div className="grid grid-cols-5 gap-2">
                  {visibleUpgrades.slice(0, 10).map((up) => {
                    const canAfford = cookies >= up.cost;
                    return (
                      <button
                        key={up.id}
                        onClick={() => buyUpgrade(up.id)}
                        disabled={!canAfford}
                        className={`relative group aspect-square rounded-lg flex items-center justify-center text-xl transition-all duration-200 border cursor-pointer ${
                          canAfford
                            ? "bg-amber-500/10 border-yellow-500/30 hover:bg-amber-500/20 hover:scale-105 active:scale-95 border-neon"
                            : "bg-zinc-950/40 border-zinc-800/40 opacity-50 cursor-not-allowed"
                        }`}
                      >
                        <span>{up.icon}</span>

                        {/* Tooltip */}
                        <div className="absolute right-0 bottom-full mb-2.5 w-56 bg-zinc-950 border border-zinc-800 rounded-lg p-3 opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 z-50 shadow-2xl">
                          <p className="text-xs font-bold text-white flex items-center gap-1.5">
                            <span>{up.icon}</span>
                            <span>{up.name}</span>
                          </p>
                          <p className="text-[10px] text-zinc-400 mt-1 leading-normal">
                            {up.description}
                          </p>
                          <div className="flex justify-between items-center mt-2 pt-2 border-t border-white/5">
                            <span className="text-[9px] uppercase font-bold text-zinc-500">Cost:</span>
                            <span className={`text-xs font-bold ${canAfford ? "text-yellow-500" : "text-red-400"}`}>
                              🍪 {formatNum(up.cost)}
                            </span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Buildings List */}
            {BUILDINGS.map((building) => {
              const count = buildings[building.id] || 0;
              const cost = getCost(building);
              const canAfford = cookies >= cost;
              const bCps = getBuildingCps(building);
              const totalCps = count * bCps;

              return (
                <button
                  key={building.id}
                  onClick={() => buyBuilding(building.id)}
                  className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all duration-150 cursor-pointer relative group ${
                    canAfford
                      ? "bg-zinc-900/60 border-zinc-800 hover:border-yellow-500/30 hover:bg-zinc-900 active:scale-[0.99] border-neon"
                      : "bg-zinc-950/20 border-zinc-900/40 opacity-50 cursor-not-allowed"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {/* Emoji badge */}
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-xl transition-all duration-300 ${
                      canAfford ? "bg-zinc-800 text-zinc-200 group-hover:bg-zinc-750" : "bg-zinc-900 text-zinc-600"
                    }`}>
                      {building.emoji}
                    </div>

                    <div className="flex flex-col">
                      <span className="font-semibold text-sm text-white">{building.name}</span>
                      <span className={`text-xs font-bold ${canAfford ? "text-yellow-500" : "text-zinc-500"}`}>
                        🍪 {formatNum(cost)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end pr-1">
                    <span className="text-lg font-black text-zinc-400 group-hover:text-white transition-colors">
                      {count}
                    </span>
                    {count > 0 && (
                      <span className="text-[9px] text-zinc-500 font-semibold uppercase">
                        +{formatNum(totalCps)}/s
                      </span>
                    )}
                  </div>

                  {/* Tooltip on Hover */}
                  <div className="absolute right-3 top-full mt-2 w-64 bg-zinc-950 border border-zinc-800 rounded-lg p-3 opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 z-50 shadow-2xl">
                    <p className="text-xs font-bold text-white flex items-center gap-1.5">
                      <span>{building.emoji}</span>
                      <span>{building.name}</span>
                    </p>
                    <p className="text-[10px] text-zinc-400 mt-1 leading-normal">
                      {building.description}
                    </p>
                    <div className="flex flex-col gap-1 mt-2.5 pt-2.5 border-t border-white/5 text-[10px]">
                      <div className="flex justify-between">
                        <span className="text-zinc-500">Each produces:</span>
                        <span className="font-bold text-zinc-300">+{formatFloat(bCps)} cookies/s</span>
                      </div>
                      {count > 0 && (
                        <div className="flex justify-between">
                          <span className="text-zinc-500">Total CPS contribution:</span>
                          <span className="font-bold text-yellow-500">+{formatFloat(totalCps)} cookies/s</span>
                        </div>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* TAB 2: UPGRADES FULL GRID */}
        {activeTab === "upgrades" && (
          <div className="flex flex-col gap-4">
            {visibleUpgrades.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                <span className="text-3xl mb-2">🔭</span>
                <p className="text-sm font-semibold text-zinc-400">No upgrades available</p>
                <p className="text-xs text-zinc-600 mt-1 leading-normal">
                  Buy more buildings or bake more cookies to unlock new tech upgrades!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-3">
                {visibleUpgrades.map((up) => {
                  const canAfford = cookies >= up.cost;
                  return (
                    <button
                      key={up.id}
                      onClick={() => buyUpgrade(up.id)}
                      disabled={!canAfford}
                      className={`relative group aspect-square rounded-xl flex flex-col items-center justify-center transition-all duration-200 border cursor-pointer ${
                        canAfford
                          ? "bg-zinc-900 border-zinc-800 hover:border-yellow-500/40 hover:bg-zinc-850 hover:scale-105 active:scale-95 border-neon"
                          : "bg-zinc-950/20 border-zinc-900/40 opacity-40 cursor-not-allowed"
                      }`}
                    >
                      <span className="text-2xl mb-1">{up.icon}</span>
                      <span className={`text-[9px] font-bold ${canAfford ? "text-yellow-500" : "text-zinc-500"}`}>
                        {formatNum(up.cost)}
                      </span>

                      {/* Tooltip */}
                      <div className="absolute right-0 top-full mt-2 w-56 bg-zinc-950 border border-zinc-800 rounded-lg p-3 opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 z-50 shadow-2xl">
                        <p className="text-xs font-bold text-white flex items-center gap-1.5">
                          <span>{up.icon}</span>
                          <span>{up.name}</span>
                        </p>
                        <p className="text-[10px] text-zinc-400 mt-1 leading-normal">
                          {up.description}
                        </p>
                        <div className="flex justify-between items-center mt-2.5 pt-2 border-t border-white/5">
                          <span className="text-[9px] uppercase font-bold text-zinc-500">Cost:</span>
                          <span className={`text-xs font-bold ${canAfford ? "text-yellow-500" : "text-red-400"}`}>
                            🍪 {formatNum(up.cost)}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
