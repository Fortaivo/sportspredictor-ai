"use client";

import { useMemo } from "react";
import {
  Shield,
  MapPin,
  Clock,
  Tv,
  ChevronRight,
  Swords,
  Zap,
  Trophy,
} from "lucide-react";
import type { GameCard as GameCardType } from "@/lib/parseResponse";

interface GameCardProps {
  game: GameCardType;
  onAnalyze?: (game: GameCardType) => void;
}

const SPORT_ICONS: Record<string, typeof Trophy> = {
  football: Trophy,
  soccer: Trophy,
  basketball: Zap,
  baseball: Shield,
  hockey: Shield,
  tennis: Zap,
  mma: Swords,
  boxing: Swords,
};

const SPORT_COLORS: Record<string, string> = {
  football: "bg-accent-green/20 text-accent-green",
  soccer: "bg-accent-green/20 text-accent-green",
  basketball: "bg-accent-orange/20 text-accent-orange",
  baseball: "bg-accent-blue/20 text-accent-blue",
  hockey: "bg-accent-blue/20 text-accent-blue",
  tennis: "bg-accent-yellow/20 text-accent-yellow",
  mma: "bg-accent-red/20 text-accent-red",
  boxing: "bg-accent-red/20 text-accent-red",
};

function isSoccerSport(sport: string): boolean {
  const s = sport.toLowerCase();
  return s === "soccer" || s === "football" || s === "fútbol" || s === "futbol";
}

function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return dateStr;
  }
}

function TeamLogo({ url, teamName }: { url: string; teamName: string }) {
  if (url && url !== "N/A" && url !== "") {
    return (
      <img
        src={url}
        alt={teamName}
        className="h-14 w-14 rounded-full object-contain bg-navy-700/50 p-1.5 ring-1 ring-white/5"
        onError={(e) => {
          (e.target as HTMLImageElement).style.display = "none";
          (e.target as HTMLImageElement).nextElementSibling?.classList.remove(
            "hidden"
          );
        }}
      />
    );
  }
  return null;
}

function TeamPlaceholder() {
  return (
    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-navy-700/60 ring-1 ring-white/5">
      <Shield className="h-6 w-6 text-navy-500" />
    </div>
  );
}

export default function GameCard({ game, onAnalyze }: GameCardProps) {
  const sportKey = game.sport.toLowerCase();
  const SportIcon = SPORT_ICONS[sportKey] ?? Trophy;
  const badgeColor =
    SPORT_COLORS[sportKey] ?? "bg-accent-purple/20 text-accent-purple";
  const showDraw = isSoccerSport(game.sport);
  const formattedDate = useMemo(() => formatDate(game.date), [game.date]);

  const hasHomeOdds = game.odds_home && game.odds_home !== "N/A";
  const hasAwayOdds = game.odds_away && game.odds_away !== "N/A";
  const hasDrawOdds = game.odds_draw && game.odds_draw !== "N/A";

  return (
    <div className="gradient-border animate-slide-up group rounded-xl bg-navy-800 shadow-lg shadow-black/20 transition-all duration-300 hover:shadow-xl hover:shadow-black/30">
      {/* Top bar */}
      <div className="flex items-center justify-between gap-3 border-b border-white/5 px-4 py-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${badgeColor}`}>
            <SportIcon className="h-3 w-3" />
            {game.sport}
          </span>
          <span className="truncate text-sm font-medium text-slate-300">
            {game.league}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 text-xs text-slate-400">
          <Clock className="h-3.5 w-3.5" />
          <span>{formattedDate}</span>
        </div>
      </div>

      {/* Teams matchup */}
      <div className="px-4 py-5">
        <div className="flex items-center justify-between gap-2 sm:gap-4">
          {/* Home team */}
          <div className="flex flex-1 flex-col items-center gap-2.5 text-center">
            <div className="relative">
              <TeamLogo url={game.home_logo} teamName={game.home_team} />
              {(!game.home_logo || game.home_logo === "N/A" || game.home_logo === "") && (
                <TeamPlaceholder />
              )}
              {game.home_logo && game.home_logo !== "N/A" && game.home_logo !== "" && (
                <div className="hidden">
                  <TeamPlaceholder />
                </div>
              )}
            </div>
            <span className="text-sm font-bold text-white leading-tight max-w-[100px] sm:max-w-[140px]">
              {game.home_team}
            </span>
            {hasHomeOdds && (
              <span className="rounded-md bg-navy-700/70 px-2.5 py-1 text-xs font-mono font-semibold text-accent-green">
                {game.odds_home}
              </span>
            )}
          </div>

          {/* VS / Draw */}
          <div className="flex flex-col items-center gap-1.5 shrink-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-navy-700/50 ring-1 ring-white/10">
              <Swords className="h-4.5 w-4.5 text-accent-blue" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
              VS
            </span>
            {showDraw && hasDrawOdds && (
              <span className="mt-0.5 rounded-md bg-navy-700/70 px-2 py-0.5 text-[10px] font-mono font-medium text-slate-400">
                Draw {game.odds_draw}
              </span>
            )}
          </div>

          {/* Away team */}
          <div className="flex flex-1 flex-col items-center gap-2.5 text-center">
            <div className="relative">
              <TeamLogo url={game.away_logo} teamName={game.away_team} />
              {(!game.away_logo || game.away_logo === "N/A" || game.away_logo === "") && (
                <TeamPlaceholder />
              )}
              {game.away_logo && game.away_logo !== "N/A" && game.away_logo !== "" && (
                <div className="hidden">
                  <TeamPlaceholder />
                </div>
              )}
            </div>
            <span className="text-sm font-bold text-white leading-tight max-w-[100px] sm:max-w-[140px]">
              {game.away_team}
            </span>
            {hasAwayOdds && (
              <span className="rounded-md bg-navy-700/70 px-2.5 py-1 text-xs font-mono font-semibold text-accent-orange">
                {game.odds_away}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="flex flex-col gap-3 border-t border-white/5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
          {game.venue && game.venue !== "N/A" && (
            <span className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-accent-blue/70" />
              <span className="truncate max-w-[180px]">{game.venue}</span>
            </span>
          )}
          {game.broadcast && game.broadcast !== "N/A" && (
            <span className="flex items-center gap-1.5">
              <Tv className="h-3.5 w-3.5 text-accent-purple/70" />
              <span>{game.broadcast}</span>
            </span>
          )}
        </div>
        <button
          onClick={() => onAnalyze?.(game)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent-green/10 px-4 py-2 text-sm font-semibold text-accent-green ring-1 ring-accent-green/20 transition-all duration-200 hover:bg-accent-green/20 hover:glow-green hover:ring-accent-green/40 active:scale-[0.97] cursor-pointer"
        >
          <Zap className="h-4 w-4" />
          Analyze Match
          <ChevronRight className="h-3.5 w-3.5 opacity-60" />
        </button>
      </div>
    </div>
  );
}
