"use client";

import { Trophy, Wifi, WifiOff } from "lucide-react";

interface HeaderProps {
  isConnected?: boolean;
}

export default function Header({ isConnected = false }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 flex h-[60px] items-center justify-between border-b border-navy-700/60 bg-navy-950/60 px-4 backdrop-blur-xl sm:px-6">
      {/* Left: Brand */}
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-green/10 ring-1 ring-accent-green/20">
          <Trophy className="h-4.5 w-4.5 text-accent-green" />
        </div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-lg font-bold tracking-tight text-white">
            SportOracle
          </span>
          <span className="rounded-sm bg-accent-green/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent-green">
            AI
          </span>
        </div>
      </div>

      {/* Center: reserved for future nav */}
      <div className="hidden md:block" />

      {/* Right: Connection status */}
      <div className="flex items-center gap-2">
        {isConnected ? (
          <>
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-green opacity-40" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent-green" />
            </span>
            <Wifi className="h-3.5 w-3.5 text-accent-green/70" />
            <span className="text-xs font-medium text-accent-green">Live</span>
          </>
        ) : (
          <>
            <span className="inline-flex h-2 w-2 rounded-full bg-slate-500" />
            <WifiOff className="h-3.5 w-3.5 text-slate-500" />
            <span className="text-xs font-medium text-slate-500">Offline</span>
          </>
        )}
      </div>
    </header>
  );
}
