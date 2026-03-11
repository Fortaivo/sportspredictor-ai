"use client";

import { useMemo } from "react";
import {
  Bot,
  User,
  Search,
  Loader2,
  ExternalLink,
  Globe,
} from "lucide-react";
import type { ChatMessage, GameCard as GameCardType } from "@/lib/parseResponse";
import GameCard from "@/components/GameCard";

/* ------------------------------------------------------------------ */
/*  Lightweight markdown-ish text renderer                            */
/* ------------------------------------------------------------------ */

function FormattedText({ text }: { text: string }) {
  const segments = useMemo(() => {
    const parts: { key: number; node: React.ReactNode }[] = [];
    let idx = 0;

    const lines = text.split("\n");
    for (let li = 0; li < lines.length; li++) {
      const line = lines[li];
      const boldRe = /\*\*(.+?)\*\*/g;
      let lastEnd = 0;
      let match;

      while ((match = boldRe.exec(line)) !== null) {
        if (match.index > lastEnd) {
          parts.push({ key: idx++, node: line.slice(lastEnd, match.index) });
        }
        parts.push({
          key: idx++,
          node: (
            <strong className="font-semibold text-white">{match[1]}</strong>
          ),
        });
        lastEnd = match.index + match[0].length;
      }
      if (lastEnd < line.length) {
        parts.push({ key: idx++, node: line.slice(lastEnd) });
      }
      if (li < lines.length - 1) {
        parts.push({ key: idx++, node: <br /> });
      }
    }
    return parts;
  }, [text]);

  return (
    <span>
      {segments.map((s) => (
        <span key={s.key}>{s.node}</span>
      ))}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Tool-call pill                                                    */
/* ------------------------------------------------------------------ */

function ToolCallPill({ name }: { name: string }) {
  const label = name
    .replace(/_/g, " ")
    .replace(/google/i, "Google")
    .replace(/search/i, "Searching");

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-blue/10 px-3 py-1 text-xs font-medium text-accent-blue ring-1 ring-accent-blue/20">
      <Search className="h-3 w-3 animate-pulse" />
      {label}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Thinking dots                                                     */
/* ------------------------------------------------------------------ */

function ThinkingDots() {
  return (
    <div className="flex items-center gap-1.5 py-1">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="h-2 w-2 rounded-full bg-accent-blue animate-pulse-glow"
          style={{ animationDelay: `${i * 0.25}s` }}
        />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Sources footer                                                    */
/* ------------------------------------------------------------------ */

function SourcesList({ sources }: { sources: ChatMessage["sources"] }) {
  if (!sources.length) return null;

  return (
    <div className="mt-3 border-t border-white/5 pt-3">
      <span className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-500">
        <Globe className="h-3 w-3" />
        Sources
      </span>
      <div className="flex flex-wrap gap-2">
        {sources.map((src, i) => (
          <a
            key={i}
            href={src.uri}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-md bg-navy-700/50 px-2 py-1 text-[11px] text-slate-400 ring-1 ring-white/5 transition-colors hover:bg-navy-600/50 hover:text-accent-blue"
          >
            <ExternalLink className="h-2.5 w-2.5" />
            <span className="max-w-[200px] truncate">
              {src.title || new URL(src.uri).hostname}
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  PredictionCard placeholder (inline)                               */
/* ------------------------------------------------------------------ */

function InlinePredictionCard({
  data,
}: {
  data: NonNullable<import("@/lib/parseResponse").StructuredBlock["data"]>;
}) {
  const { prediction, match, league } = data;
  const pct = Math.round(prediction.confidence);

  const barColor =
    pct >= 70 ? "bg-accent-green" : pct >= 50 ? "bg-accent-orange" : "bg-accent-red";
  const glowColor =
    pct >= 70 ? "glow-green" : pct >= 50 ? "glow-orange" : "";

  return (
    <div
      className={`gradient-border rounded-xl bg-navy-800 p-5 ${glowColor}`}
    >
      <div className="mb-3 flex items-center justify-between">
        <div>
          <p className="text-sm font-bold text-white">{match}</p>
          <p className="text-xs text-slate-400">{league}</p>
        </div>
        <span className="rounded-full bg-accent-green/10 px-3 py-1 text-xs font-bold text-accent-green ring-1 ring-accent-green/20">
          {prediction.winner}
        </span>
      </div>

      {/* Confidence bar */}
      <div className="mb-2 text-xs font-medium text-slate-400">
        Confidence
      </div>
      <div className="mb-1 h-2 w-full overflow-hidden rounded-full bg-navy-700">
        <div
          className={`h-full rounded-full ${barColor} transition-all duration-700`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="mb-4 text-right text-xs font-mono font-semibold text-white">
        {pct}%
      </div>

      {/* Win probabilities */}
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-lg bg-navy-700/60 px-2 py-2">
          <p className="text-lg font-bold text-accent-green">
            {Math.round(prediction.home_win_pct)}%
          </p>
          <p className="text-[10px] uppercase tracking-wider text-slate-500">
            Home
          </p>
        </div>
        <div className="rounded-lg bg-navy-700/60 px-2 py-2">
          <p className="text-lg font-bold text-slate-300">
            {Math.round(prediction.draw_pct)}%
          </p>
          <p className="text-[10px] uppercase tracking-wider text-slate-500">
            Draw
          </p>
        </div>
        <div className="rounded-lg bg-navy-700/60 px-2 py-2">
          <p className="text-lg font-bold text-accent-orange">
            {Math.round(prediction.away_win_pct)}%
          </p>
          <p className="text-[10px] uppercase tracking-wider text-slate-500">
            Away
          </p>
        </div>
      </div>

      {/* Key factors */}
      {data.key_factors?.length > 0 && (
        <div className="mt-4 space-y-1.5">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
            Key Factors
          </p>
          {data.key_factors.slice(0, 4).map((f, i) => (
            <div
              key={i}
              className="flex items-start gap-2 text-xs text-slate-300"
            >
              <span
                className={`mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                  f.impact === "positive"
                    ? "bg-accent-green"
                    : f.impact === "negative"
                      ? "bg-accent-red"
                      : "bg-slate-500"
                }`}
              />
              <span>
                <strong className="text-white">{f.factor}:</strong>{" "}
                {f.description}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Reasoning */}
      {data.reasoning && (
        <div className="mt-4 rounded-lg bg-navy-700/40 p-3">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1.5">
            Analysis
          </p>
          <p className="text-xs leading-relaxed text-slate-300">
            {data.reasoning}
          </p>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main export                                                       */
/* ------------------------------------------------------------------ */

interface MessageBubbleProps {
  message: ChatMessage;
  onAnalyze?: (game: GameCardType) => void;
}

export default function MessageBubble({
  message,
  onAnalyze,
}: MessageBubbleProps) {
  const isUser = message.role === "user";

  return (
    <div
      className={`animate-slide-up flex gap-3 ${
        isUser ? "flex-row-reverse" : "flex-row"
      }`}
    >
      {/* Avatar */}
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
          isUser
            ? "bg-accent-blue/15 ring-1 ring-accent-blue/25"
            : "bg-navy-700 ring-1 ring-white/5"
        }`}
      >
        {isUser ? (
          <User className="h-4 w-4 text-accent-blue" />
        ) : (
          <Bot className="h-4 w-4 text-accent-green" />
        )}
      </div>

      {/* Bubble */}
      <div
        className={`max-w-[85%] sm:max-w-[75%] lg:max-w-[65%] space-y-3 ${
          isUser ? "items-end" : "items-start"
        }`}
      >
        {/* Text bubble */}
        {(message.text || message.loading) && (
          <div
            className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
              isUser
                ? "bg-accent-blue/15 text-white ring-1 ring-accent-blue/20 rounded-br-md"
                : "bg-navy-800 text-slate-200 ring-1 ring-white/5 rounded-bl-md"
            }`}
          >
            {message.loading && !message.text ? (
              <div className="space-y-2">
                <ThinkingDots />
                {(message.toolCalls?.length ?? 0) > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {message.toolCalls!.map((tc, i) => (
                      <ToolCallPill key={i} name={tc} />
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <>
                <FormattedText text={message.text} />
                {message.loading && (
                  <Loader2 className="mt-1.5 inline-block h-3.5 w-3.5 animate-spin text-accent-blue/60" />
                )}
              </>
            )}
          </div>
        )}

        {/* Structured blocks */}
        {message.structured.map((block, i) => {
          if (block.type === "game_cards" && block.cards?.length) {
            return (
              <div key={`gc-${i}`} className="space-y-3 w-full">
                {block.cards.map((card, j) => (
                  <GameCard
                    key={`card-${i}-${j}`}
                    game={card}
                    onAnalyze={onAnalyze}
                  />
                ))}
              </div>
            );
          }
          if (block.type === "prediction" && block.data) {
            return (
              <InlinePredictionCard key={`pred-${i}`} data={block.data} />
            );
          }
          if (block.error) {
            return (
              <div
                key={`err-${i}`}
                className="rounded-lg bg-accent-red/10 px-4 py-2 text-sm text-accent-red ring-1 ring-accent-red/20"
              >
                {block.error}
              </div>
            );
          }
          return null;
        })}

        {/* Sources */}
        {!isUser && message.sources.length > 0 && (
          <SourcesList sources={message.sources} />
        )}
      </div>
    </div>
  );
}
