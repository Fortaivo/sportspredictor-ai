"use client";

import { useEffect, useRef, useState } from "react";

interface ConfidenceMeterProps {
  percentage: number;
  label: string;
  color?: string;
  size?: number;
}

export default function ConfidenceMeter({
  percentage,
  label,
  color = "var(--color-accent-green)",
  size = 120,
}: ConfidenceMeterProps) {
  const [animatedPct, setAnimatedPct] = useState(0);
  const rafRef = useRef<number | null>(null);

  const strokeWidth = size * 0.09;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedPct / 100) * circumference;

  useEffect(() => {
    const start = performance.now();
    const duration = 1200;
    const target = Math.min(100, Math.max(0, percentage));

    function tick(now: number) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      setAnimatedPct(ease * target);
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      }
    }

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [percentage]);

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="drop-shadow-lg"
          style={{
            filter: `drop-shadow(0 0 8px ${color}33)`,
          }}
        >
          {/* Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--color-navy-700)"
            strokeWidth={strokeWidth}
          />
          {/* Progress arc */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
            style={{ transition: "stroke-dashoffset 0.05s linear" }}
          />
        </svg>

        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="font-bold tracking-tight"
            style={{
              fontSize: size * 0.26,
              color,
              textShadow: `0 0 12px ${color}44`,
            }}
          >
            {Math.round(animatedPct)}%
          </span>
        </div>
      </div>
      <span className="text-xs font-medium uppercase tracking-widest text-slate-400">
        {label}
      </span>
    </div>
  );
}
