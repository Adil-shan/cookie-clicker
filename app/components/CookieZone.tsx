"use client"

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useGame } from "../context/GameContext";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  decay: number;
  rotation: number;
  vRot: number;
}

interface FloatingText {
  id: number;
  x: number;
  y: number;
  text: string;
}

export default function CookieZone() {
  const { cookies, cps, cpc, clickCookie, activeBuffs } = useGame();
  const [bakeryName, setBakeryName] = useState<string>("Adventurous Baker");
  const [isEditingName, setIsEditingName] = useState<boolean>(false);
  const [nameInput, setNameInput] = useState<string>("");
  
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const requestRef = useRef<number | null>(null);
  const isClickingRef = useRef<boolean>(false);
  const [cookieScale, setCookieScale] = useState<number>(1);

  // Load bakery name
  useEffect(() => {
    const saved = localStorage.getItem("cookie_clicker_bakery_name");
    if (saved) {
      setBakeryName(saved);
    }
  }, []);

  const handleSaveName = () => {
    if (nameInput.trim()) {
      setBakeryName(nameInput.trim());
      localStorage.setItem("cookie_clicker_bakery_name", nameInput.trim());
    }
    setIsEditingName(false);
  };

  // Canvas particle physics simulation
  const spawnParticles = useCallback((x: number, y: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const colors = ["#854d0e", "#a16207", "#ca8a04", "#eab308", "#713f12", "#5c3c0a"];
    const count = 12;

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 6;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2, // Bias upwards slightly
        radius: 2 + Math.random() * 5,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1,
        decay: 0.02 + Math.random() * 0.02,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.2,
      });
    }
  }, []);

  const animate = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const particles = particlesRef.current;
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.25; // Gravity
      p.vx *= 0.98;  // Friction
      p.rotation += p.vRot;
      p.alpha -= p.decay;

      if (p.alpha <= 0) {
        particles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      
      // Draw rectangular/triangular crumbs for realism
      if (i % 2 === 0) {
        ctx.fillRect(-p.radius, -p.radius, p.radius * 1.5, p.radius * 1.5);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    requestRef.current = requestAnimationFrame(animate);
  }, []);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [animate]);

  // Adjust canvas size to match layout
  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      if (canvas && canvas.parentElement) {
        canvas.width = canvas.parentElement.clientWidth;
        canvas.height = canvas.parentElement.clientHeight;
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleCookieClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const containerRect = e.currentTarget.parentElement?.getBoundingClientRect();
    const cookieRect = e.currentTarget.getBoundingClientRect();
    
    if (!containerRect) return;

    // Local coordinates inside CookieZone container for particles
    const px = e.clientX - containerRect.left;
    const py = e.clientY - containerRect.top;

    // Cookie click coordinate relative to the body (for floating text positioning)
    const tx = e.clientX;
    const ty = e.clientY;

    clickCookie(px, py);
    spawnParticles(px, py);

    // Animation scale pop
    setCookieScale(0.92);
    setTimeout(() => setCookieScale(1), 80);

    // Floating text
    const textId = Date.now() + Math.random();
    // Format cpc nicely
    const formatCpc = cpc >= 10 ? Math.floor(cpc).toLocaleString() : cpc.toFixed(1);
    
    // Add buff color if Click Frenzy active
    const isClickFrenzy = activeBuffs.some(b => b.name === "Click Frenzy");
    const labelText = isClickFrenzy ? `+${formatCpc} 🔥` : `+${formatCpc}`;

    setFloatingTexts((prev) => [
      ...prev,
      { id: textId, x: tx, y: ty, text: labelText },
    ]);

    setTimeout(() => {
      setFloatingTexts((prev) => prev.filter((t) => t.id !== textId));
    }, 1000);
  };

  // Format cookie counts cleanly
  const formatCookies = (val: number) => {
    if (val < 1000000) {
      return Math.floor(val).toLocaleString();
    }
    // Render millions, billions, etc.
    const abbreviations = [
      { value: 1e6, symbol: " Million" },
      { value: 1e9, symbol: " Billion" },
      { value: 1e12, symbol: " Trillion" },
      { value: 1e15, symbol: " Quadrillion" }
    ];
    for (let i = abbreviations.length - 1; i >= 0; i--) {
      if (val >= abbreviations[i].value) {
        return (val / abbreviations[i].value).toFixed(3) + abbreviations[i].symbol;
      }
    }
    return Math.floor(val).toLocaleString();
  };

  const isFrenzy = activeBuffs.some((b) => b.name === "Frenzy");
  const isClickFrenzy = activeBuffs.some((b) => b.name === "Click Frenzy");

  return (
    <div className="relative w-full h-full flex flex-col justify-between items-center py-8 px-4 overflow-hidden border-r border-white/5 bg-zinc-950/20 select-none">
      {/* Background Rotating Ray Glow */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div 
          className={`absolute top-1/2 left-1/2 w-[600px] h-[600px] rounded-full transition-opacity duration-500 opacity-60 ${
            isFrenzy || isClickFrenzy ? "cookie-glow-active" : "cookie-glow"
          }`}
          style={{ transform: "translate(-50%, -50%)" }}
        />
        {/* Sunburst Rays */}
        <div 
          className={`absolute top-1/2 left-1/2 w-[800px] h-[800px] bg-[radial-gradient(circle_at_center,rgba(234,179,8,0.05)_0%,transparent_60%)] animate-spin-slow pointer-events-none opacity-40`}
          style={{
            backgroundImage: `repeating-conic-gradient(from 0deg, rgba(234,179,8,0.04) 0deg 15deg, transparent 15deg 30deg)`
          }}
        />
      </div>

      {/* Physics crumb canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-10" />

      {/* Header Info */}
      <div className="z-10 text-center flex flex-col items-center">
        {isEditingName ? (
          <div className="flex items-center gap-2 mt-1">
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value.slice(0, 20))}
              placeholder={bakeryName}
              className="bg-zinc-900 border border-yellow-500/30 text-white px-3 py-1 text-sm rounded-lg focus:outline-none focus:border-yellow-500"
              maxLength={20}
              autoFocus
              onKeyDown={(e) => e.key === "Enter" && handleSaveName()}
              onBlur={handleSaveName}
            />
            <button onClick={handleSaveName} className="text-yellow-500 hover:text-yellow-400 text-sm font-bold">
              ✓
            </button>
          </div>
        ) : (
          <h2 
            onClick={() => {
              setNameInput(bakeryName);
              setIsEditingName(true);
            }}
            className="text-lg font-semibold tracking-wide text-zinc-400 hover:text-yellow-500 transition-colors cursor-pointer group flex items-center gap-1"
          >
            <span>{bakeryName}'s Bakery</span>
            <span className="opacity-0 group-hover:opacity-100 text-[10px] text-zinc-500 transition-opacity ml-1">✏️</span>
          </h2>
        )}

        <h1 className="text-3xl font-black mt-4 text-white tracking-tight select-all drop-shadow-md text-shadow-glow">
          {formatCookies(cookies)}
        </h1>
        <p className="text-sm font-medium text-zinc-400 mt-1 select-none flex items-center gap-1">
          <span>per second:</span>
          <span className={`font-bold ${isFrenzy ? "text-yellow-500 font-extrabold" : "text-yellow-600"}`}>
            +{formatCookies(cps)}
          </span>
        </p>
      </div>

      {/* Cookie Asset Clicker */}
      <div className="relative my-auto z-10 flex items-center justify-center w-full max-w-[280px] aspect-square">
        <div
          onClick={handleCookieClick}
          className="relative w-full h-full cursor-pointer transition-transform duration-100 ease-out active:scale-95 group"
          style={{ transform: `scale(${cookieScale})` }}
        >
          {/* Outer glowing halo */}
          <div className={`absolute inset-0 rounded-full blur-2xl transition-opacity duration-300 opacity-0 group-hover:opacity-100 ${
            isClickFrenzy ? "bg-amber-400/40" : "bg-yellow-500/25"
          }`} />

          {/* Interactive cookie image */}
          <img
            src="/cookie.png"
            alt="Big Cookie"
            draggable="false"
            className="w-full h-full object-contain rounded-full select-none select-none-all select-none-img transition-all duration-300 group-hover:scale-105 filter drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)] cursor-pointer"
          />
        </div>
      </div>

      {/* Buff Indicators Footer */}
      <div className="z-10 w-full px-4 flex flex-col gap-2">
        {activeBuffs.map((buff) => (
          <div
            key={buff.id}
            className={`w-full py-1.5 px-3 rounded-lg text-xs font-semibold flex justify-between items-center border border-dashed ${
              buff.name === "Frenzy" 
                ? "bg-yellow-500/10 border-yellow-500/40 text-yellow-500" 
                : "bg-red-500/10 border-red-500/40 text-red-400"
            }`}
          >
            <span className="flex items-center gap-1.5">
              <span>{buff.name === "Frenzy" ? "✨" : "🔥"}</span>
              <span>{buff.name} ({buff.multiplier}x)</span>
            </span>
            <span className="font-mono text-[10px] bg-black/40 px-1.5 py-0.5 rounded">
              {buff.duration.toFixed(1)}s
            </span>
          </div>
        ))}
      </div>

      {/* Floating Labels Portal */}
      <div className="fixed inset-0 pointer-events-none z-50">
        {floatingTexts.map((item) => (
          <div
            key={item.id}
            className={`absolute font-black text-2xl drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] pointer-events-none select-none animate-fade-rise ${
              isClickFrenzy ? "text-amber-300 text-3xl font-extrabold" : "text-white"
            }`}
            style={{ left: item.x, top: item.y }}
          >
            {item.text}
          </div>
        ))}
      </div>
    </div>
  );
}
