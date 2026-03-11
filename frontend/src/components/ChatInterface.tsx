"use client";

import {
  useRef,
  useEffect,
  useState,
  useCallback,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { Send, Sparkles, Trophy, Zap, Flame, Swords } from "lucide-react";
import { useChat } from "@/hooks/useChat";
import MessageBubble from "@/components/MessageBubble";
import type { GameCard as GameCardType } from "@/lib/parseResponse";

/* ------------------------------------------------------------------ */
/*  Suggestion chips for the empty state                              */
/* ------------------------------------------------------------------ */

const SUGGESTIONS = [
  {
    text: "What Premier League games are this weekend?",
    icon: Trophy,
    color: "text-accent-green",
    ring: "ring-accent-green/20 hover:ring-accent-green/40",
    bg: "bg-accent-green/5 hover:bg-accent-green/10",
  },
  {
    text: "Analyze the next El Clasico",
    icon: Swords,
    color: "text-accent-blue",
    ring: "ring-accent-blue/20 hover:ring-accent-blue/40",
    bg: "bg-accent-blue/5 hover:bg-accent-blue/10",
  },
  {
    text: "Who will win the NBA Finals?",
    icon: Flame,
    color: "text-accent-orange",
    ring: "ring-accent-orange/20 hover:ring-accent-orange/40",
    bg: "bg-accent-orange/5 hover:bg-accent-orange/10",
  },
  {
    text: "Upcoming UFC fights",
    icon: Zap,
    color: "text-accent-purple",
    ring: "ring-accent-purple/20 hover:ring-accent-purple/40",
    bg: "bg-accent-purple/5 hover:bg-accent-purple/10",
  },
] as const;

/* ------------------------------------------------------------------ */
/*  Empty / Welcome state                                             */
/* ------------------------------------------------------------------ */

function WelcomeState({ onSend }: { onSend: (text: string) => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-12 animate-slide-up">
      {/* Logo glow backdrop */}
      <div className="relative mb-6">
        <div className="absolute -inset-6 rounded-full bg-accent-green/5 blur-2xl" />
        <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-navy-800 ring-1 ring-white/10 glow-green">
          <Trophy className="h-10 w-10 text-accent-green" />
        </div>
      </div>

      <h1 className="text-gradient text-4xl font-extrabold tracking-tight sm:text-5xl">
        SportOracle AI
      </h1>
      <p className="mt-3 text-lg text-slate-400">Your AI Sports Analyst</p>
      <p className="mt-1.5 max-w-md text-center text-sm text-slate-500">
        Ask about any sport, league, or matchup. Get real-time predictions
        powered by hundreds of data sources.
      </p>

      {/* Suggestion chips */}
      <div className="mt-10 grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
        {SUGGESTIONS.map((s) => {
          const Icon = s.icon;
          return (
            <button
              key={s.text}
              onClick={() => onSend(s.text)}
              className={`group flex items-center gap-3 rounded-xl ${s.bg} px-4 py-3.5 text-left text-sm font-medium text-slate-300 ring-1 ${s.ring} transition-all duration-200 hover:text-white active:scale-[0.98] cursor-pointer`}
            >
              <Icon
                className={`h-4.5 w-4.5 shrink-0 ${s.color} transition-transform duration-200 group-hover:scale-110`}
              />
              <span>{s.text}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main ChatInterface                                                */
/* ------------------------------------------------------------------ */

export default function ChatInterface() {
  const { messages, isLoading, sendMessage } = useChat();
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  /* Auto-scroll to bottom on new content */
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages]);

  /* Auto-resize textarea */
  useEffect(() => {
    const ta = inputRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = `${Math.min(ta.scrollHeight, 160)}px`;
  }, [input]);

  const handleSend = useCallback(
    (text?: string) => {
      const msg = (text ?? input).trim();
      if (!msg) return;
      sendMessage(msg);
      setInput("");
      if (inputRef.current) {
        inputRef.current.style.height = "auto";
      }
    },
    [input, sendMessage]
  );

  const handleSubmit = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      handleSend();
    },
    [handleSend]
  );

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend]
  );

  const handleAnalyze = useCallback(
    (game: GameCardType) => {
      sendMessage(
        `Give me a detailed prediction for ${game.home_team} vs ${game.away_team} (${game.league})`
      );
    },
    [sendMessage]
  );

  const hasMessages = messages.length > 0;

  return (
    <div className="flex flex-1 flex-col min-h-0">
      {/* Messages area */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto scroll-smooth"
      >
        {hasMessages ? (
          <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6">
            {messages.map((msg) => (
              <MessageBubble
                key={msg.id}
                message={msg}
                onAnalyze={handleAnalyze}
              />
            ))}

            {/* Scroll anchor */}
            <div className="h-px" />
          </div>
        ) : (
          <WelcomeState onSend={handleSend} />
        )}
      </div>

      {/* Input bar */}
      <div className="shrink-0 border-t border-white/5 bg-navy-950/80 backdrop-blur-xl">
        <form
          onSubmit={handleSubmit}
          className="mx-auto flex w-full max-w-3xl items-end gap-3 px-4 py-3"
        >
          <div className="relative flex flex-1 items-end rounded-2xl bg-navy-800/80 ring-1 ring-white/10 transition-all duration-200 focus-within:ring-accent-blue/40 focus-within:glow-blue">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about any sport, league, or matchup..."
              rows={1}
              disabled={isLoading}
              className="flex-1 resize-none bg-transparent px-4 py-3 text-sm text-white placeholder-slate-500 outline-none disabled:opacity-50"
            />
            {isLoading && (
              <div className="flex items-center gap-1 pr-3 pb-3">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="h-1.5 w-1.5 rounded-full bg-accent-blue animate-pulse-glow"
                    style={{ animationDelay: `${i * 0.2}s` }}
                  />
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="group flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-accent-blue to-accent-green text-navy-950 shadow-lg shadow-accent-green/20 transition-all duration-200 hover:shadow-accent-green/40 hover:scale-105 active:scale-95 disabled:opacity-30 disabled:shadow-none disabled:hover:scale-100 cursor-pointer"
          >
            {isLoading ? (
              <Sparkles className="h-5 w-5 animate-pulse" />
            ) : (
              <Send className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            )}
          </button>
        </form>

        {/* Bottom safe area indicator */}
        <div className="mx-auto max-w-3xl px-4 pb-2">
          <p className="text-center text-[10px] text-slate-600">
            SportOracle AI can make mistakes. Verify important predictions.
          </p>
        </div>
      </div>
    </div>
  );
}
