"use client";

import { useState } from "react";
import {
  ExternalLink,
  ChevronDown,
  ChevronUp,
  BookOpen,
} from "lucide-react";
import type { Source } from "@/lib/parseResponse";

function truncateUrl(uri: string, max = 40): string {
  try {
    const url = new URL(uri);
    const display = url.hostname + url.pathname;
    return display.length > max ? display.slice(0, max) + "…" : display;
  } catch {
    return uri.length > max ? uri.slice(0, max) + "…" : uri;
  }
}

export default function SourceCitation({ sources }: { sources: Source[] }) {
  const [open, setOpen] = useState(false);

  if (!sources.length) return null;

  return (
    <div className="animate-slide-up rounded-lg bg-navy-800/60 px-4 py-3">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-2 text-sm font-medium text-slate-300 transition-colors hover:text-white"
      >
        <BookOpen size={14} className="text-accent-blue" />
        Sources ({sources.length})
        <span className="ml-auto">
          {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </span>
      </button>

      {open && (
        <div className="mt-3 flex flex-wrap gap-2">
          {sources.map((src, i) => (
            <a
              key={i}
              href={src.uri}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-navy-700/80 px-3 py-1.5 text-xs text-accent-blue transition-colors hover:bg-navy-600"
            >
              <ExternalLink size={11} className="shrink-0 opacity-70" />
              <span className="max-w-[200px] truncate font-medium">
                {src.title}
              </span>
              <span className="hidden text-slate-500 sm:inline">
                — {truncateUrl(src.uri, 30)}
              </span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
