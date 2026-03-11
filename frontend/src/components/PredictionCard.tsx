"use client";

import {
  TrendingUp,
  TrendingDown,
  Minus,
  Activity,
  Shield,
  AlertTriangle,
  Users,
  BarChart3,
  Brain,
  Swords,
  Heart,
} from "lucide-react";
import type { PredictionData, KeyFactor } from "@/lib/parseResponse";
import ConfidenceMeter from "./ConfidenceMeter";

/* ------------------------------------------------------------------ */
/*  Sub-components                                                     */
/* ------------------------------------------------------------------ */

function SectionHeading({
  icon: Icon,
  title,
}: {
  icon: React.ElementType;
  title: string;
}) {
  return (
    <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-slate-300">
      <Icon size={16} className="text-accent-blue" />
      {title}
    </h3>
  );
}

function ImpactIndicator({ impact }: { impact: KeyFactor["impact"] }) {
  if (impact === "positive")
    return <TrendingUp size={16} className="shrink-0 text-accent-green" />;
  if (impact === "negative")
    return <TrendingDown size={16} className="shrink-0 text-accent-red" />;
  return <Minus size={16} className="shrink-0 text-slate-500" />;
}

function FormDots({ results }: { results: string }) {
  const colorMap: Record<string, string> = {
    W: "bg-accent-green",
    D: "bg-accent-yellow",
    L: "bg-accent-red",
  };

  return (
    <div className="flex items-center gap-1.5">
      {results.split("").map((ch, i) => (
        <span
          key={i}
          className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold text-navy-950 ${colorMap[ch] ?? "bg-slate-600"}`}
        >
          {ch}
        </span>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */

export default function PredictionCard({
  prediction: p,
}: {
  prediction: PredictionData;
}) {
  const [homeTeam, awayTeam] = p.match.split(" vs ");
  const isHome = p.prediction.winner === homeTeam;

  return (
    <div className="animate-slide-up gradient-border w-full space-y-6 rounded-xl bg-navy-800 p-6 md:p-8">
      {/* ── Header ─────────────────────────────────────────── */}
      <header className="space-y-1 text-center">
        <div className="flex items-center justify-center gap-2 text-xs font-medium uppercase tracking-widest text-accent-blue">
          <Activity size={14} />
          {p.league} &middot; {p.sport}
        </div>
        <h2 className="text-gradient text-2xl font-extrabold tracking-tight md:text-3xl">
          {p.match}
        </h2>
        <p className="text-xs text-slate-500">{p.date}</p>
      </header>

      {/* ── Prediction Banner ──────────────────────────────── */}
      <div className="glow-green relative overflow-hidden rounded-lg bg-navy-900/80 px-6 py-5 text-center">
        <div className="absolute inset-0 bg-gradient-to-r from-accent-green/5 via-transparent to-accent-blue/5" />
        <p className="relative mb-1 text-xs font-semibold uppercase tracking-widest text-slate-400">
          Predicted Winner
        </p>
        <p className="relative text-3xl font-black text-accent-green md:text-4xl"
          style={{ textShadow: "0 0 24px rgba(0,255,135,.25)" }}
        >
          {p.prediction.winner}
        </p>
        <p className="relative mt-1 text-sm text-slate-400">
          Confidence&nbsp;
          <span className="font-bold text-white">{p.prediction.confidence}%</span>
        </p>
      </div>

      {/* ── Win Probability Bar ────────────────────────────── */}
      <section>
        <SectionHeading icon={BarChart3} title="Win Probability" />
        <div className="overflow-hidden rounded-full">
          <div className="flex h-7 w-full text-[10px] font-bold">
            <div
              className="flex items-center justify-center bg-accent-green text-navy-950 transition-all duration-700"
              style={{ width: `${p.prediction.home_win_pct}%` }}
            >
              {p.prediction.home_win_pct > 8 && `${p.prediction.home_win_pct}%`}
            </div>
            <div
              className="flex items-center justify-center bg-accent-yellow text-navy-950 transition-all duration-700"
              style={{ width: `${p.prediction.draw_pct}%` }}
            >
              {p.prediction.draw_pct > 8 && `${p.prediction.draw_pct}%`}
            </div>
            <div
              className="flex items-center justify-center bg-accent-orange text-navy-950 transition-all duration-700"
              style={{ width: `${p.prediction.away_win_pct}%` }}
            >
              {p.prediction.away_win_pct > 8 && `${p.prediction.away_win_pct}%`}
            </div>
          </div>
        </div>
        <div className="mt-1.5 flex justify-between text-[10px] font-medium text-slate-500">
          <span>{homeTeam}</span>
          <span>Draw</span>
          <span>{awayTeam}</span>
        </div>
      </section>

      {/* ── Confidence Meters ──────────────────────────────── */}
      <section className="flex flex-wrap items-start justify-center gap-6">
        <ConfidenceMeter
          percentage={p.prediction.home_win_pct}
          label={homeTeam ?? "Home"}
          color="var(--color-accent-green)"
        />
        <ConfidenceMeter
          percentage={p.prediction.draw_pct}
          label="Draw"
          color="var(--color-accent-yellow)"
        />
        <ConfidenceMeter
          percentage={p.prediction.away_win_pct}
          label={awayTeam ?? "Away"}
          color="var(--color-accent-orange)"
        />
      </section>

      {/* ── Key Factors ────────────────────────────────────── */}
      <section>
        <SectionHeading icon={Brain} title="Key Factors" />
        <ul className="space-y-2">
          {p.key_factors.map((kf, i) => (
            <li
              key={i}
              className="flex items-start gap-3 rounded-lg bg-navy-900/60 px-4 py-3"
            >
              <ImpactIndicator impact={kf.impact} />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-200">
                  {kf.factor}
                </p>
                <p className="text-xs leading-relaxed text-slate-400">
                  {kf.description}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* ── Form Comparison ────────────────────────────────── */}
      <section>
        <SectionHeading icon={Activity} title="Recent Form" />
        <div className="grid grid-cols-2 gap-4">
          {([["home", homeTeam], ["away", awayTeam]] as const).map(
            ([side, name]) => {
              const f = p.form[side];
              return (
                <div
                  key={side}
                  className="space-y-3 rounded-lg bg-navy-900/60 p-4"
                >
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    {name}
                  </p>
                  <FormDots results={f.last_5} />
                  <div className="flex gap-4 text-xs text-slate-400">
                    <span>
                      <span className="font-semibold text-accent-green">
                        {f.goals_scored}
                      </span>{" "}
                      scored
                    </span>
                    <span>
                      <span className="font-semibold text-accent-red">
                        {f.goals_conceded}
                      </span>{" "}
                      conceded
                    </span>
                  </div>
                </div>
              );
            }
          )}
        </div>
      </section>

      {/* ── Head-to-Head ───────────────────────────────────── */}
      <section>
        <SectionHeading icon={Swords} title="Head to Head" />
        <div className="grid grid-cols-4 gap-3 text-center">
          {[
            { label: "Matches", value: p.h2h.total_matches },
            { label: `${homeTeam} wins`, value: p.h2h.home_wins },
            { label: "Draws", value: p.h2h.draws },
            { label: `${awayTeam} wins`, value: p.h2h.away_wins },
          ].map((s) => (
            <div
              key={s.label}
              className="rounded-lg bg-navy-900/60 px-3 py-3"
            >
              <p className="text-xl font-bold text-white">{s.value}</p>
              <p className="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-slate-500">
                {s.label}
              </p>
            </div>
          ))}
        </div>
        {p.h2h.last_meeting && (
          <p className="mt-2 text-xs text-slate-500">
            Last meeting: <span className="text-slate-300">{p.h2h.last_meeting}</span>
          </p>
        )}
      </section>

      {/* ── Injuries ───────────────────────────────────────── */}
      {(p.injuries.home.length > 0 || p.injuries.away.length > 0) && (
        <section>
          <SectionHeading icon={AlertTriangle} title="Injuries & Absences" />
          <div className="grid grid-cols-2 gap-4">
            {([["home", homeTeam], ["away", awayTeam]] as const).map(
              ([side, name]) => (
                <div
                  key={side}
                  className="space-y-2 rounded-lg bg-navy-900/60 p-4"
                >
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    {name}
                  </p>
                  {p.injuries[side].length === 0 ? (
                    <p className="flex items-center gap-1.5 text-xs text-slate-500">
                      <Heart size={12} className="text-accent-green" />
                      No reported absences
                    </p>
                  ) : (
                    <ul className="space-y-1">
                      {p.injuries[side].map((player, i) => (
                        <li
                          key={i}
                          className="flex items-center gap-1.5 text-xs text-slate-400"
                        >
                          <AlertTriangle
                            size={12}
                            className="shrink-0 text-accent-red"
                          />
                          {player}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )
            )}
          </div>
        </section>
      )}

      {/* ── Reasoning ──────────────────────────────────────── */}
      <section>
        <SectionHeading icon={Shield} title="Analysis" />
        <blockquote className="rounded-lg border-l-2 border-accent-blue/40 bg-navy-900/60 px-5 py-4 text-sm leading-relaxed text-slate-300">
          {p.reasoning}
        </blockquote>
      </section>
    </div>
  );
}
