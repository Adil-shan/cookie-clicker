"use client"

import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from "react";
import { useSound } from "../hooks/useSound";

export interface Building {
  id: string;
  name: string;
  baseCost: number;
  baseCps: number;
  description: string;
  emoji: string;
}

export interface Upgrade {
  id: string;
  name: string;
  cost: number;
  description: string;
  type: "click" | "building";
  targetId: string; // "click" or building ID
  multiplier: number;
  icon: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  emoji: string;
  category: "cookies" | "clicks" | "buildings" | "golden" | "prestige";
}

export const BUILDINGS: Building[] = [
  { id: "cursor", name: "Cursor", baseCost: 15, baseCps: 0.1, description: "Autoclicks once every 10 seconds.", emoji: "🖱️" },
  { id: "grandma", name: "Grandma", baseCost: 100, baseCps: 1, description: "A nice grandma to bake cookies.", emoji: "👵" },
  { id: "farm", name: "Farm", baseCost: 1100, baseCps: 8, description: "Grows cookie plants from cookie seeds.", emoji: "🌾" },
  { id: "mine", name: "Mine", baseCost: 12000, baseCps: 47, description: "Mines out cookie dough.", emoji: "⛏️" },
  { id: "factory", name: "Factory", baseCost: 130000, baseCps: 260, description: "Mass-produces cookies.", emoji: "🏭" },
  { id: "bank", name: "Bank", baseCost: 1400000, baseCps: 1400, description: "Generates cookie interest.", emoji: "🏦" },
  { id: "temple", name: "Temple", baseCost: 20000000, baseCps: 7800, description: "A temple dedicated to cookie worship.", emoji: "🕌" },
  { id: "wizard", name: "Wizard Tower", baseCost: 330000000, baseCps: 44000, description: "Summons cookies out of thin air.", emoji: "🧙" },
];

export const UPGRADES: Upgrade[] = [
  { id: "click_01", name: "Reinforced Cursors", cost: 100, description: "Clicking and Cursors are twice as efficient.", type: "click", targetId: "click", multiplier: 2, icon: "👍" },
  { id: "click_02", name: "Carpal Tunnel Prevention", cost: 500, description: "Clicking and Cursors are twice as efficient.", type: "click", targetId: "click", multiplier: 2, icon: "🧤" },
  { id: "cursor_01", name: "Forwards from Grandma", cost: 1000, description: "Cursors are twice as efficient.", type: "building", targetId: "cursor", multiplier: 2, icon: "📧" },
  { id: "grandma_01", name: "Steel-plated Rolling Pins", cost: 2000, description: "Grandmas are twice as efficient.", type: "building", targetId: "grandma", multiplier: 2, icon: "🥖" },
  { id: "grandma_02", name: "Lubricated Dentures", cost: 10000, description: "Grandmas are twice as efficient.", type: "building", targetId: "grandma", multiplier: 2, icon: "🦷" },
  { id: "farm_01", name: "Plastic Spades", cost: 11000, description: "Farms are twice as efficient.", type: "building", targetId: "farm", multiplier: 2, icon: "🥄" },
  { id: "farm_02", name: "Reinforced Spades", cost: 55000, description: "Farms are twice as efficient.", type: "building", targetId: "farm", multiplier: 2, icon: "🚜" },
  { id: "mine_01", name: "Sugar Gas", cost: 120000, description: "Mines are twice as efficient.", type: "building", targetId: "mine", multiplier: 2, icon: "🧪" },
  { id: "mine_02", name: "Megadrill", cost: 600000, description: "Mines are twice as efficient.", type: "building", targetId: "mine", multiplier: 2, icon: "⚙️" },
  { id: "factory_01", name: "Starlight Shingles", cost: 1300000, description: "Factories are twice as efficient.", type: "building", targetId: "factory", multiplier: 2, icon: "✨" },
  { id: "bank_01", name: "Tainted Gold", cost: 14000000, description: "Banks are twice as efficient.", type: "building", targetId: "bank", multiplier: 2, icon: "🪙" },
  { id: "temple_01", name: "Sacrificial Sugar", cost: 200000000, description: "Temples are twice as efficient.", type: "building", targetId: "temple", multiplier: 2, icon: "🩸" },
  { id: "wizard_01", name: "Magic Dust", cost: 3300000000, description: "Wizard Towers are twice as efficient.", type: "building", targetId: "wizard", multiplier: 2, icon: "🔮" },
];

export const ACHIEVEMENTS: Achievement[] = [
  { id: "cookies_1", name: "Wake and Bake", description: "Bake 1 cookie all-time.", emoji: "🍳", category: "cookies" },
  { id: "cookies_100", name: "Making Dough", description: "Bake 100 cookies all-time.", emoji: "🥣", category: "cookies" },
  { id: "cookies_10k", name: "Cookie Monster", description: "Bake 10,000 cookies all-time.", emoji: "👹", category: "cookies" },
  { id: "cookies_1m", name: "Cookie Colossus", description: "Bake 1,000,000 cookies all-time.", emoji: "🪐", category: "cookies" },
  { id: "clicks_1", name: "First Contact", description: "Click the big cookie 1 time.", emoji: "☝️", category: "clicks" },
  { id: "clicks_100", name: "Clicker Fanatic", description: "Click the big cookie 100 times.", emoji: "⚡", category: "clicks" },
  { id: "clicks_1000", name: "Clicker God", description: "Click the big cookie 1,000 times.", emoji: "☄️", category: "clicks" },
  { id: "grandma_1", name: "Grandma's Friend", description: "Own 1 Grandma.", emoji: "❤️", category: "buildings" },
  { id: "grandma_10", name: "Grandma Assembly Line", description: "Own 10 Grandmas.", emoji: "🧶", category: "buildings" },
  { id: "buildings_25", name: "Empire Builder", description: "Own 25 total buildings.", emoji: "👑", category: "buildings" },
  { id: "golden_1", name: "Lucky Break", description: "Click a Golden Cookie.", emoji: "🍀", category: "golden" },
  { id: "prestige_1", name: "Tabula Rasa", description: "Prestige at least once.", emoji: "🕊️", category: "prestige" },
];

interface ActiveBuff {
  id: string; // "frenzy" (7x CPS) or "click_frenzy" (777x CPC)
  name: string;
  duration: number; // remaining duration in seconds
  maxDuration: number;
  multiplier: number;
  type: "cps" | "cpc";
}

interface GameContextType {
  cookies: number;
  totalCookiesEarned: number;
  clickCount: number;
  goldenCookieClicks: number;
  buildings: Record<string, number>;
  upgrades: string[];
  achievements: string[];
  prestigeLevel: number;
  timePlayed: number;
  cps: number;
  cpc: number;
  activeBuffs: ActiveBuff[];
  soundOn: boolean;
  toggleSound: () => void;
  clickCookie: (x: number, y: number) => void;
  buyBuilding: (id: string) => void;
  buyUpgrade: (id: string) => void;
  prestige: () => void;
  resetGame: () => void;
  unlockedAchievementToast: Achievement | null;
  clearAchievementToast: () => void;
  triggerGoldenCookieClick: () => void;
  offlineEarnings: { amount: number; seconds: number } | null;
  clearOfflineEarnings: () => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const { soundOn, toggleSound, playSound } = useSound();

  // State definitions
  const [cookies, setCookies] = useState<number>(0);
  const [totalCookiesEarned, setTotalCookiesEarned] = useState<number>(0);
  const [clickCount, setClickCount] = useState<number>(0);
  const [goldenCookieClicks, setGoldenCookieClicks] = useState<number>(0);
  
  // Initial building count: all 0
  const [buildings, setBuildings] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    BUILDINGS.forEach((b) => (initial[b.id] = 0));
    return initial;
  });

  const [upgrades, setUpgrades] = useState<string[]>([]);
  const [achievements, setAchievements] = useState<string[]>([]);
  const [prestigeLevel, setPrestigeLevel] = useState<number>(0);
  const [timePlayed, setTimePlayed] = useState<number>(0);
  const [activeBuffs, setActiveBuffs] = useState<ActiveBuff[]>([]);
  
  // Custom toast notification triggers
  const [unlockedAchievementToast, setUnlockedAchievementToast] = useState<Achievement | null>(null);
  const [offlineEarnings, setOfflineEarnings] = useState<{ amount: number; seconds: number } | null>(null);

  // References for ticker loop
  const lastTickRef = useRef<number>(Date.now());
  const initialLoadRef = useRef<boolean>(false);

  // Calculate building costs based on owned count
  const getBuildingCost = useCallback((building: Building, count: number) => {
    return Math.floor(building.baseCost * Math.pow(1.15, count));
  }, []);

  // Calculate CPS and CPC dynamically based on current owned, upgrades, and buffs
  const [cps, setCps] = useState<number>(0);
  const [cpc, setCpc] = useState<number>(1);

  // Recalculate stats whenever buildings, upgrades, prestige, or buffs change
  useEffect(() => {
    // 1. Calculate Base CPS from buildings
    let baseCps = 0;
    BUILDINGS.forEach((b) => {
      const count = buildings[b.id] || 0;
      let buildingCps = b.baseCps;

      // Apply upgrades specific to this building
      upgrades.forEach((upId) => {
        const upgrade = UPGRADES.find((u) => u.id === upId);
        if (upgrade && upgrade.type === "building" && upgrade.targetId === b.id) {
          buildingCps *= upgrade.multiplier;
        }
      });

      baseCps += count * buildingCps;
    });

    // 2. Apply Prestige Level multiplier (+2% per prestige level)
    const prestigeMultiplier = 1 + prestigeLevel * 0.02;
    baseCps *= prestigeMultiplier;

    // 3. Apply active CPS buffs (e.g. Frenzy 7x)
    let finalCps = baseCps;
    activeBuffs.forEach((buff) => {
      if (buff.type === "cps") {
        finalCps *= buff.multiplier;
      }
    });

    // 4. Calculate CPC
    let baseCpc = 1;
    // Apply upgrades specific to clicking
    upgrades.forEach((upId) => {
      const upgrade = UPGRADES.find((u) => u.id === upId);
      if (upgrade && upgrade.type === "click" && upgrade.targetId === "click") {
        baseCpc *= upgrade.multiplier;
      }
    });

    // Cursors also add clicking power based on count in classic cookie clicker
    const cursorCount = buildings["cursor"] || 0;
    // Each cursor upgrade multiplies cursor efficiency, so CPC gets a boost
    let cursorContribution = 0.1 * cursorCount;
    upgrades.forEach((upId) => {
      const upgrade = UPGRADES.find((u) => u.id === upId);
      if (upgrade && upgrade.type === "building" && upgrade.targetId === "cursor") {
        cursorContribution *= upgrade.multiplier;
      }
    });
    // Add 1% of CPS to click power per click upgrade
    const clickUpgradeCount = upgrades.filter(u => u.startsWith("click_")).length;
    baseCpc += cursorContribution + (finalCps * 0.01 * clickUpgradeCount);

    // Apply active CPC buffs (e.g. Click Frenzy 777x)
    let finalCpc = baseCpc;
    activeBuffs.forEach((buff) => {
      if (buff.type === "cpc") {
        finalCpc *= buff.multiplier;
      }
    });

    setCps(finalCps);
    setCpc(Math.max(1, finalCpc));
  }, [buildings, upgrades, prestigeLevel, activeBuffs]);

  // Load game state
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = localStorage.getItem("cookie_clicker_save");
      if (saved) {
        const data = JSON.parse(saved);
        setCookies(data.cookies || 0);
        setTotalCookiesEarned(data.totalCookiesEarned || 0);
        setClickCount(data.clickCount || 0);
        setGoldenCookieClicks(data.goldenCookieClicks || 0);
        
        const loadedBuildings: Record<string, number> = {};
        BUILDINGS.forEach((b) => {
          loadedBuildings[b.id] = data.buildings?.[b.id] || 0;
        });
        setBuildings(loadedBuildings);
        setUpgrades(data.upgrades || []);
        setAchievements(data.achievements || []);
        setPrestigeLevel(data.prestigeLevel || 0);
        setTimePlayed(data.timePlayed || 0);

        // Check for offline progress
        if (data.lastSaved) {
          const elapsedMs = Date.now() - data.lastSaved;
          const elapsedSec = Math.floor(elapsedMs / 1000);
          if (elapsedSec > 10) {
            // Calculate CPS with saved buildings and upgrades
            let savedCps = 0;
            BUILDINGS.forEach((b) => {
              const count = data.buildings?.[b.id] || 0;
              let bCps = b.baseCps;
              (data.upgrades || []).forEach((upId: string) => {
                const upgrade = UPGRADES.find((u) => u.id === upId);
                if (upgrade && upgrade.type === "building" && upgrade.targetId === b.id) {
                  bCps *= upgrade.multiplier;
                }
              });
              savedCps += count * bCps;
            });
            const pLevel = data.prestigeLevel || 0;
            savedCps *= (1 + pLevel * 0.02);

            if (savedCps > 0) {
              const earned = elapsedSec * savedCps;
              setCookies((prev) => prev + earned);
              setTotalCookiesEarned((prev) => prev + earned);
              setOfflineEarnings({ amount: earned, seconds: elapsedSec });
            }
          }
        }
      }
    } catch (e) {
      console.error("Failed to load save", e);
    }
    initialLoadRef.current = true;
    lastTickRef.current = Date.now();
  }, []);

  // Save game state helper
  const saveGame = useCallback(() => {
    if (!initialLoadRef.current || typeof window === "undefined") return;
    try {
      const data = {
        cookies,
        totalCookiesEarned,
        clickCount,
        goldenCookieClicks,
        buildings,
        upgrades,
        achievements,
        prestigeLevel,
        timePlayed,
        lastSaved: Date.now(),
      };
      localStorage.setItem("cookie_clicker_save", JSON.stringify(data));
    } catch (e) {
      console.error("Failed to save game", e);
    }
  }, [cookies, totalCookiesEarned, clickCount, goldenCookieClicks, buildings, upgrades, achievements, prestigeLevel, timePlayed]);

  // Autosave every 10 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      saveGame();
    }, 10000);
    return () => clearInterval(interval);
  }, [saveGame]);

  // Main game ticker (runs every 100ms)
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const deltaSec = (now - lastTickRef.current) / 1000;
      lastTickRef.current = now;

      // Increment game time
      setTimePlayed((prev) => prev + deltaSec);

      // Increment cookies based on current CPS
      if (cps > 0) {
        const added = cps * deltaSec;
        setCookies((prev) => prev + added);
        setTotalCookiesEarned((prev) => prev + added);
      }

      // Tick down active buffs
      setActiveBuffs((prev) =>
        prev
          .map((b) => ({ ...b, duration: b.duration - deltaSec }))
          .filter((b) => b.duration > 0)
      );
    }, 100);

    return () => clearInterval(interval);
  }, [cps]);

  // Trigger achievements check whenever relevant stats update
  const triggerUnlockAchievement = useCallback((id: string) => {
    setAchievements((prev) => {
      if (prev.includes(id)) return prev;
      
      const ach = ACHIEVEMENTS.find((a) => a.id === id);
      if (ach) {
        setUnlockedAchievementToast(ach);
        playSound("achievement");
      }
      return [...prev, id];
    });
  }, [playSound]);

  useEffect(() => {
    if (!initialLoadRef.current) return;

    // Check cookie count achievements
    if (totalCookiesEarned >= 1) triggerUnlockAchievement("cookies_1");
    if (totalCookiesEarned >= 100) triggerUnlockAchievement("cookies_100");
    if (totalCookiesEarned >= 10000) triggerUnlockAchievement("cookies_10k");
    if (totalCookiesEarned >= 1000000) triggerUnlockAchievement("cookies_1m");

    // Check clicking achievements
    if (clickCount >= 1) triggerUnlockAchievement("clicks_1");
    if (clickCount >= 100) triggerUnlockAchievement("clicks_100");
    if (clickCount >= 1000) triggerUnlockAchievement("clicks_1000");

    // Check building achievements
    const grandmaCount = buildings["grandma"] || 0;
    if (grandmaCount >= 1) triggerUnlockAchievement("grandma_1");
    if (grandmaCount >= 10) triggerUnlockAchievement("grandma_10");

    const totalBuildings = Object.values(buildings).reduce((a, b) => a + b, 0);
    if (totalBuildings >= 25) triggerUnlockAchievement("buildings_25");

    if (goldenCookieClicks >= 1) triggerUnlockAchievement("golden_1");
    if (prestigeLevel >= 1) triggerUnlockAchievement("prestige_1");
  }, [totalCookiesEarned, clickCount, buildings, goldenCookieClicks, prestigeLevel, triggerUnlockAchievement]);

  // Interactions
  const clickCookie = useCallback((x: number, y: number) => {
    playSound("click");
    setClickCount((prev) => prev + 1);
    setCookies((prev) => prev + cpc);
    setTotalCookiesEarned((prev) => prev + cpc);
  }, [cpc, playSound]);

  const buyBuilding = useCallback((id: string) => {
    const building = BUILDINGS.find((b) => b.id === id);
    if (!building) return;

    const count = buildings[id] || 0;
    const cost = getBuildingCost(building, count);

    if (cookies >= cost) {
      playSound("buy");
      setCookies((prev) => prev - cost);
      setBuildings((prev) => ({
        ...prev,
        [id]: count + 1,
      }));
    }
  }, [cookies, buildings, getBuildingCost, playSound]);

  const buyUpgrade = useCallback((id: string) => {
    const upgrade = UPGRADES.find((u) => u.id === id);
    if (!upgrade || upgrades.includes(id)) return;

    if (cookies >= upgrade.cost) {
      playSound("buy");
      setCookies((prev) => prev - upgrade.cost);
      setUpgrades((prev) => [...prev, id]);
    }
  }, [cookies, upgrades, playSound]);

  const prestige = useCallback(() => {
    // Prestige requirement: at least 1,000,000 total cookies earned
    if (totalCookiesEarned < 1000000) return;

    // Calculate new prestige level from total cookies earned
    const newLvl = Math.floor(Math.pow(totalCookiesEarned / 1000000, 0.5));
    if (newLvl <= prestigeLevel) return;

    playSound("achievement");
    setPrestigeLevel(newLvl);

    // Reset progress
    setCookies(0);
    const resetBuildings: Record<string, number> = {};
    BUILDINGS.forEach((b) => (resetBuildings[b.id] = 0));
    setBuildings(resetBuildings);
    setUpgrades([]);
    setActiveBuffs([]);
    
    // Quick save
    setTimeout(() => {
      saveGame();
    }, 50);
  }, [totalCookiesEarned, prestigeLevel, playSound, saveGame]);

  const resetGame = useCallback(() => {
    if (typeof window === "undefined") return;
    if (confirm("Are you absolutely sure you want to reset your bakery? All cookies, upgrades, achievements, and prestige will be lost!")) {
      localStorage.removeItem("cookie_clicker_save");
      setCookies(0);
      setTotalCookiesEarned(0);
      setClickCount(0);
      setGoldenCookieClicks(0);
      const resetBuildings: Record<string, number> = {};
      BUILDINGS.forEach((b) => (resetBuildings[b.id] = 0));
      setBuildings(resetBuildings);
      setUpgrades([]);
      setAchievements([]);
      setPrestigeLevel(0);
      setTimePlayed(0);
      setActiveBuffs([]);
      setOfflineEarnings(null);
    }
  }, []);

  const clearAchievementToast = useCallback(() => {
    setUnlockedAchievementToast(null);
  }, []);

  const clearOfflineEarnings = useCallback(() => {
    setOfflineEarnings(null);
  }, []);

  const triggerGoldenCookieClick = useCallback(() => {
    playSound("golden");
    setGoldenCookieClicks((prev) => prev + 1);

    // 50% chance for Frenzy (7x CPS for 30s), 50% chance for Click Frenzy (777x CPC for 15s)
    const isFrenzy = Math.random() < 0.5;
    
    if (isFrenzy) {
      const newBuff: ActiveBuff = {
        id: "frenzy_" + Date.now(),
        name: "Frenzy",
        duration: 30,
        maxDuration: 30,
        multiplier: 7,
        type: "cps",
      };
      setActiveBuffs((prev) => [...prev.filter(b => b.name !== "Frenzy"), newBuff]);
    } else {
      const newBuff: ActiveBuff = {
        id: "click_frenzy_" + Date.now(),
        name: "Click Frenzy",
        duration: 15,
        maxDuration: 15,
        multiplier: 777,
        type: "cpc",
      };
      setActiveBuffs((prev) => [...prev.filter(b => b.name !== "Click Frenzy"), newBuff]);
    }
  }, [playSound]);

  return (
    <GameContext.Provider
      value={{
        cookies,
        totalCookiesEarned,
        clickCount,
        goldenCookieClicks,
        buildings,
        upgrades,
        achievements,
        prestigeLevel,
        timePlayed,
        cps,
        cpc,
        activeBuffs,
        soundOn,
        toggleSound,
        clickCookie,
        buyBuilding,
        buyUpgrade,
        prestige,
        resetGame,
        unlockedAchievementToast,
        clearAchievementToast,
        triggerGoldenCookieClick,
        offlineEarnings,
        clearOfflineEarnings,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error("useGame must be used within a GameProvider");
  }
  return context;
}
